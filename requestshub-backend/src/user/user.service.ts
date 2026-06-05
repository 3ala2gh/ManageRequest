import {
    BadRequestException,
    ConflictException,
    HttpException,
    HttpStatus,
    Injectable,
    InternalServerErrorException,
    NotFoundException,
} from '@nestjs/common';
import { CreateClientDto } from './dto/createClient.dto';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { MailService } from '../mail/mail.service';
import { Prisma } from '../generated/prisma/client';
import { searchClientDto } from './dto/searchClientDto.dto';
import { updateClientDto } from './dto/updateClientDto';
import { usersFilterDto } from './dto/usersFilterDto';
import { CreateUserDto } from './dto/createUser.dto';
import { AuditLogService } from '../audit-log/audit-log.service';
import { AUDIT_ACTIONS } from '../audit-log/audit-actions.constants';

const CLIENT_ROLE_NAME = 'CLIENT';

@Injectable()
export class UserService {
    constructor(
        private prisma: PrismaService,
        private mailer: MailService,
        private auditLogService: AuditLogService,
    ) {}

    private async getRoleIdByName(roleName: string) {
        const role = await this.prisma.role.findFirst({
            where: {
                roleName: {
                    equals: roleName,
                    mode: 'insensitive',
                },
            },
        });

        if (!role) {
            throw new NotFoundException(`Role "${roleName}" not found`);
        }

        return role.id;
    }

    // Create client function will be different from the user
    async createClient(createClientDto: CreateClientDto, actorId?: number) {
        const clientRoleId = await this.getRoleIdByName(CLIENT_ROLE_NAME);

        const morePages = createClientDto.morePages
            .split(',')
            .map((page) => page.trim())
            .filter((page) => page.length > 0);

        const allPages = [...createClientDto.pages, ...morePages];

        try {
            const result = await this.prisma.$transaction(async (tx) => {
                const hashedPass = await bcrypt.hash(
                    createClientDto.password,
                    10,
                );

                const user = await tx.user.create({
                    data: {
                        name: createClientDto.name,
                        email: createClientDto.email,
                        password: hashedPass,
                        phoneNumber: createClientDto.phoneNumber ?? null,
                        roleId: clientRoleId,

                        client: {
                            create: {
                                projectName: createClientDto.projectName,
                                teamId: createClientDto.teamId,
                                invitationStatus: 'PENDING',
                                pages: {
                                    create: allPages.map((page: string) => ({
                                        pageName: page,
                                    })),
                                },
                            },
                        },
                    },
                    include: {
                        client: {
                            include: { pages: true },
                        },
                    },
                });

                return user;
            });

            // send email AFTER successful transaction
            await this.mailer.sendClientAccount(
                result.email,
                createClientDto.password,
            );

            await this.auditLogService.log({
                actorId,
                action: AUDIT_ACTIONS.CLIENT_CREATED,
                itemType: 'CLIENT',
                itemId: result.id,
                itemLabel: `${result.name} (${result.email})`,
            });

            const { password, ...safeUser } = result;
            return safeUser;
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError) {
                if (error.code === 'P2002') {
                    throw new ConflictException('Email already exists');
                }
            }
            throw error;
        }
    }

    async updateClient(
        updateClientDto: updateClientDto,
        id: number,
        actorId?: number,
    ) {
        const clientRoleId = await this.getRoleIdByName(CLIENT_ROLE_NAME);
        const {
            name,
            email,
            projectName,
            phoneNumber,
            teamId,
            pages,
            morePages,
        } = updateClientDto;

        const userUpdate: any = {};
        const clientUpdate: any = {};

        // this way to check if fileds is exist and store in object
        if (name) userUpdate.name = name;
        if (email) userUpdate.email = email;
        if (phoneNumber) userUpdate.phoneNumber = phoneNumber;
        if (projectName) clientUpdate.projectName = projectName;
        if (teamId) clientUpdate.teamId = teamId;

        let pagesToCreate: string[] = [];

        if (pages && Array.isArray(pages) && pages.length > 0) {
            pagesToCreate = [...pagesToCreate, ...pages];
        }
        if (
            morePages &&
            typeof morePages === 'string' &&
            morePages.trim() !== ''
        ) {
            const extra = morePages
                .split(',')
                .map((p) => p.trim().toUpperCase())
                .filter((p) => p !== '');

            pagesToCreate = [...pagesToCreate, ...extra];
        }

        // to remove duplicate
        pagesToCreate = [...new Set(pagesToCreate)];

        if (
            Object.keys(userUpdate).length === 0 &&
            Object.keys(clientUpdate).length === 0 &&
            pagesToCreate.length === 0
        ) {
            throw new BadRequestException(
                'Please fill at least one field to update',
            );
        }

        try {
            //check if user exist
            const FindUser = await this.prisma.user.findFirst({
                where: { id, roleId: clientRoleId },
            });

            if (!FindUser) {
                throw new NotFoundException('The client Not Found');
            }

            // use transaction to confirm that client and user is updated
            await this.prisma.$transaction(async (tx) => {
                if (Object.keys(userUpdate).length > 0) {
                    await tx.user.update({
                        where: { id },
                        data: userUpdate,
                    });
                }

                if (
                    Object.keys(clientUpdate).length > 0 ||
                    pagesToCreate.length > 0
                ) {
                    await tx.client.update({
                        where: { userId: id },
                        data: {
                            ...clientUpdate,
                            pages: {
                                deleteMany: {},
                                create:
                                    pagesToCreate.length > 0
                                        ? pagesToCreate.map((pageName) => ({
                                              pageName,
                                          }))
                                        : [],
                            },
                        },
                    });
                }
            });
            await this.auditLogService.log({
                actorId,
                action: AUDIT_ACTIONS.CLIENT_UPDATED,
                itemType: 'CLIENT',
                itemId: id,
                itemLabel: updateClientDto.projectName ?? updateClientDto.email,
            });

            return { message: 'Updated successfully' };
        } catch (error: any) {
            if (error.code === 'P2025') {
                throw new NotFoundException('The client record was not found');
            }
            if (error.code === 'P2002') {
                throw new BadRequestException('Email already exists');
            }

            if (error instanceof NotFoundException) throw error;

            throw new InternalServerErrorException(
                'An unexpected error occurred',
            );
        }
    }
    async findUserByEmail(email: string) {
        const user = await this.prisma.user.findUnique({
            where: {
                email,
            },
            include: {
                role: {
                    include: {
                        permissions: true,
                    },
                },
            },
        });

        if (!user) {
            throw new HttpException(
                'Invalid email or password',
                HttpStatus.FORBIDDEN,
            );
        }

        return user;
    }

    async searchClient(query: searchClientDto) {
        const clientRoleId = await this.getRoleIdByName(CLIENT_ROLE_NAME);
        const search = query.searchInput;
        const isSearching = !!search; //  // const isSearching = search? true:false; like this

        let page = isSearching ? 1 : query.pageNumber || 1;
        let pageSize = query.pageSize;

        //without active condition
        const whereClause: any = {
            roleId: clientRoleId,
            ...(isSearching
                ? {
                      OR: [
                          { name: { contains: search, mode: 'insensitive' } },
                          { email: { contains: search, mode: 'insensitive' } },
                          {
                              client: {
                                  projectName: {
                                      contains: search,
                                      mode: 'insensitive',
                                  },
                              },
                          },
                      ],
                  }
                : {}),
        };

        // with whereClause but with active condition
        const activeWhereClause = {
            ...whereClause,
            client: {
                ...whereClause.client,
                invitationStatus: 'ACTIVE',
            },
        };

        try {
            const [totalCount, activeCount, clients] = await Promise.all([
                this.prisma.user.count({ where: whereClause }),
                this.prisma.user.count({ where: activeWhereClause }),
                this.prisma.user.findMany({
                    where: whereClause,
                    orderBy: { createdAt: 'desc' },
                    skip: isSearching ? undefined : (page - 1) * pageSize,
                    take: isSearching ? undefined : pageSize + 1,
                    select: {
                        id: true,
                        name: true,
                        phoneNumber: true,
                        createdAt: true,
                        email: true,
                        client: {
                            select: {
                                projectName: true,
                                invitationStatus: true,
                                team: true,
                                isAllRequestDone: true,
                                pages: { select: { id: true, pageName: true } },
                            },
                        },
                    },
                }),
            ]);

            // check if client exist
            if (!clients || clients.length === 0) {
                throw new NotFoundException(
                    `No clients found matching "${search}"`,
                );
            }

            let finalClients = clients;
            let hasNextPage = false;

            //check for pagenation size
            if (!isSearching) {
                hasNextPage = clients.length > pageSize;
                finalClients = hasNextPage
                    ? clients.slice(0, pageSize)
                    : clients;
            }

            return {
                clients: finalClients,
                hasNextPage,
                totalClient: totalCount,
                activeClient: activeCount,
            };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(
                'Search failed due to a server error',
            );
        }
    }
    async getAllUsers(filters: usersFilterDto) {
        try {
            const search = filters.search?.trim();
            const roleName = filters.roleName?.trim().toUpperCase();
            const teamId = filters.teamId ?? filters.team;
            const sortDirection = filters.sortDirection === 'desc' ? 'desc' : 'asc';
            const parsedId =
                search && /^\d+$/.test(search) ? Number(search) : undefined;

            return this.prisma.user.findMany({
                where: {
                    ...(search
                        ? {
                              OR: [
                                  {
                                      name: {
                                          contains: search,
                                          mode: 'insensitive',
                                      },
                                  },
                                  {
                                      email: {
                                          contains: search,
                                          mode: 'insensitive',
                                      },
                                  },
                                  ...(parsedId ? [{ id: parsedId }] : []),
                              ],
                          }
                        : {}),
                    role: {
                        roleName: {
                            not: CLIENT_ROLE_NAME,
                            ...(roleName
                                ? {
                                      equals: roleName,
                                      mode: 'insensitive',
                                  }
                                : {}),
                        },
                    },
                    ...(typeof teamId === 'number'
                        ? { teams: { some: { id: teamId } } }
                        : {}),
                },
                orderBy: { id: sortDirection },
                include: { role: true, teams: true },
            });
        } catch (error: any) {
            throw new InternalServerErrorException(
                error.message || 'An error has occured',
            );
        }
    }
    async updateUserRole(id: number, roleId: number, actorId?: number) {
        try {
            await this.prisma.user.update({
                where: { id },
                data: {
                    roleId,
                },
            });

            await this.auditLogService.log({
                actorId,
                action: AUDIT_ACTIONS.USER_ROLE_UPDATED,
                itemType: 'USER',
                itemId: id,
                itemLabel: `roleId=${roleId}`,
            });
        } catch (error: any) {
            throw new InternalServerErrorException(
                error.message || 'An error has occured',
            );
        }
    }
    async updateUserTeam(id: number, teamIds: number[], actorId?: number) {
        try {
            await this.prisma.user.update({
                where: { id },
                data: {
                    teams: { set: teamIds.map((teamId) => ({ id: teamId })) },
                },
            });

            await this.auditLogService.log({
                actorId,
                action: AUDIT_ACTIONS.USER_TEAM_UPDATED,
                itemType: 'USER',
                itemId: id,
                itemLabel: `teamIds=${teamIds.join(',')}`,
            });
        } catch (error: any) {
            throw new InternalServerErrorException(
                error.message || 'An error has occured',
            );
        }
    }

    // ! Create user function for admin to create user with any role except client
    async createUser(createUserDto: CreateUserDto, actorId?: number) {
        let newUser;
        const { name, email, password, teamIds, roleId } = createUserDto;
        try {
            // Hash the password before storing it in the database
            const hashedPass = await bcrypt.hash(password, 10);
            newUser = await this.prisma.user.create({
                data: {
                    name,
                    email,
                    password: hashedPass,
                    teams: { connect: teamIds.map((id) => ({ id })) },
                    roleId,
                },
            });

            if (newUser) {
                await this.mailer.sendClientAccount(email, password);
            }

            await this.auditLogService.log({
                actorId,
                action: AUDIT_ACTIONS.USER_CREATED,
                itemType: 'USER',
                itemId: newUser.id,
                itemLabel: `${newUser.name} (${newUser.email})`,
            });

            const { password: _, ...safeUser } = newUser;
            return safeUser;
        } catch (error: any) {
            if (error.code === 'P2002') {
                throw new ConflictException('Email already exists');
            }
            if (newUser) {
                try {
                    await this.prisma.user.delete({
                        where: { id: newUser.id },
                    });
                } catch (rollbackError) {
                    console.log('Rollback failed:', rollbackError);
                }
            }
            throw new InternalServerErrorException(
                error.message || 'An error has occured',
            );
        }
    }
}
