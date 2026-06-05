import 'dotenv/config';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import {
    PrismaClient,
    invitationStatus,
    Priority,
    Type,
} from '../src/generated/prisma/client';
import bcrypt from 'bcrypt';

const connectionString = `${process.env.TEMPLATE_DB_URL}`;

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const PERMISSIONS = {
    CREATE_REQUEST: 'CREATE_REQUEST',

    VIEW_CLIENT_DASHBOARD: 'VIEW_CLIENT_DASHBOARD',
    VIEW_CLIENT_MANAGEMENT: 'VIEW_CLIENT_MANAGEMENT',
    VIEW_ROLES_MANAGEMENT: 'VIEW_ROLES_MANAGEMENT',
    VIEW_USER_MANAGEMENT: 'VIEW_USER_MANAGEMENT',
    VIEW_LOG_AUDIT_PAGE: 'VIEW_LOG_AUDIT_PAGE',
    VIEW_REQUEST_DASHBOARD: 'VIEW_REQUEST_DASHBOARD',
    VIEW_NOTIFICATION: 'VIEW_NOTIFICATION',
    VIEW_TEAMS_MANAGEMENT: 'VIEW_TEAMS_MANAGEMENT',
    VIEW_MEMBERS_TEAM: 'VIEW_MEMBERS_TEAM',

    CREATE_CLIENT: 'CREATE_CLIENT',
    CREATE_USER: 'CREATE_USER',
    CREATE_TEAM: 'CREATE_TEAM',
    UPDATE_TEAM: 'UPDATE_TEAM',
    UPDATE_ROLE: 'UPDATE_ROLE',
    SEND_REMINDER: 'SEND_REMINDER',
    EDIT_TEAM: 'EDIT_TEAM',
    EDIT_CLIENT: 'EDIT_CLIENT',

    ASSIGN_USER_TO_REQUEST: 'ASSIGN_USER_TO_REQUEST',

    MOVE_REQUEST_TODO_TO_IN_PROGRESS: 'MOVE_REQUEST_TODO_TO_IN_PROGRESS',
    MOVE_REQUEST_IN_PROGRESS_TO_TODO: 'MOVE_REQUEST_IN_PROGRESS_TO_TODO',

    MOVE_REQUEST_IN_PROGRESS_TO_READY_FOR_TESTING:
        'MOVE_REQUEST_IN_PROGRESS_TO_READY_FOR_TESTING',
    MOVE_REQUEST_READY_FOR_TESTING_TO_IN_PROGRESS:
        'MOVE_REQUEST_READY_FOR_TESTING_TO_IN_PROGRESS',

    MOVE_REQUEST_TODO_TO_READY_FOR_TESTING:
        'MOVE_REQUEST_TODO_TO_READY_FOR_TESTING',
    MOVE_REQUEST_READY_FOR_TESTING_TO_TODO:
        'MOVE_REQUEST_READY_FOR_TESTING_TO_TODO',

    MOVE_REQUEST_READY_FOR_TESTING_TO_PM_BA_APPROVAL:
        'MOVE_REQUEST_READY_FOR_TESTING_TO_PM_BA_APPROVAL',
    MOVE_REQUEST_PM_BA_APPROVAL_TO_READY_FOR_TESTING:
        'MOVE_REQUEST_PM_BA_APPROVAL_TO_READY_FOR_TESTING',

    MOVE_REQUEST_PM_BA_APPROVAL_TO_DONE: 'MOVE_REQUEST_PM_BA_APPROVAL_TO_DONE',
    MOVE_REQUEST_DONE_TO_PM_BA_APPROVAL: 'MOVE_REQUEST_DONE_TO_PM_BA_APPROVAL',

    MOVE_REQUEST_TODO_TO_PM_BA_APPROVAL: 'MOVE_REQUEST_TODO_TO_PM_BA_APPROVAL',
    MOVE_REQUEST_PM_BA_APPROVAL_TO_TODO: 'MOVE_REQUEST_PM_BA_APPROVAL_TO_TODO',

    MOVE_REQUEST_TODO_TO_DONE: 'MOVE_REQUEST_TODO_TO_DONE',
    MOVE_REQUEST_DONE_TO_TODO: 'MOVE_REQUEST_DONE_TO_TODO',

    MOVE_REQUEST_IN_PROGRESS_TO_PM_BA_APPROVAL:
        'MOVE_REQUEST_IN_PROGRESS_TO_PM_BA_APPROVAL',
    MOVE_REQUEST_PM_BA_APPROVAL_TO_IN_PROGRESS:
        'MOVE_REQUEST_PM_BA_APPROVAL_TO_IN_PROGRESS',

    MOVE_REQUEST_IN_PROGRESS_TO_DONE: 'MOVE_REQUEST_IN_PROGRESS_TO_DONE',
    MOVE_REQUEST_DONE_TO_IN_PROGRESS: 'MOVE_REQUEST_DONE_TO_IN_PROGRESS',

    MOVE_REQUEST_READY_FOR_TESTING_TO_DONE:
        'MOVE_REQUEST_READY_FOR_TESTING_TO_DONE',
    MOVE_REQUEST_DONE_TO_READY_FOR_TESTING:
        'MOVE_REQUEST_DONE_TO_READY_FOR_TESTING',
} as const;

async function seedPermission(name: string) {
    return prisma.permission.upsert({
        where: { name },
        update: {},
        create: { name },
    });
}

async function syncRolePermissions(roleId: number, permissionIds: number[]) {
    await prisma.role.update({
        where: { id: roleId },
        data: {
            permissions: {
                set: permissionIds.map((id) => ({ id })),
            },
        },
    });
}

async function addTransition(
    fromStatusId: number,
    toStatusId: number,
    permissionId: number,
) {
    await prisma.requestStatusTransition.upsert({
        where: {
            fromStatusId_toStatusId_permissionId: {
                fromStatusId,
                toStatusId,
                permissionId,
            },
        },
        update: {},
        create: {
            fromStatusId,
            toStatusId,
            permissionId,
        },
    });
}

async function seedRoles() {
    const roleNames = ['SUPER_ADMIN', 'CLIENT', 'BA', 'QA', 'DEVELOPER', 'PM'];

    for (const roleName of roleNames) {
        await prisma.role.upsert({
            where: { roleName },
            update: {},
            create: { roleName },
        });
    }

    const [superAdminRole, clientRole, baRole, qaRole, developerRole, pmRole] =
        await Promise.all([
            prisma.role.findUniqueOrThrow({
                where: { roleName: 'SUPER_ADMIN' },
            }),
            prisma.role.findUniqueOrThrow({
                where: { roleName: 'CLIENT' },
            }),
            prisma.role.findUniqueOrThrow({
                where: { roleName: 'BA' },
            }),
            prisma.role.findUniqueOrThrow({
                where: { roleName: 'QA' },
            }),
            prisma.role.findUniqueOrThrow({
                where: { roleName: 'DEVELOPER' },
            }),
            prisma.role.findUniqueOrThrow({
                where: { roleName: 'PM' },
            }),
        ]);

    console.log('✅ Roles seeded');

    return {
        superAdminRole,
        clientRole,
        baRole,
        qaRole,
        developerRole,
        pmRole,
    };
}

async function seedPermissions() {
    const permissions = await Promise.all(
        Object.values(PERMISSIONS).map((permissionName) =>
            seedPermission(permissionName),
        ),
    );

    const permissionByName = Object.fromEntries(
        permissions.map((permission) => [permission.name, permission]),
    );

    console.log('✅ Permissions seeded');

    return permissionByName;
}

async function seedRolePermissions(roleIds: {
    superAdminRole: { id: number };
    clientRole: { id: number };
    baRole: { id: number };
    qaRole: { id: number };
    developerRole: { id: number };
    pmRole: { id: number };
}) {
    const permissions = await seedPermissions();
    const idsByName = (names: string[]) =>
        names.map((permissionName) => permissions[permissionName].id);
    const transitionPermissions = Object.values(PERMISSIONS).filter(
        (permissionName) => permissionName.startsWith('MOVE_REQUEST_'),
    );

    const clientPermissions = [
        PERMISSIONS.CREATE_REQUEST,
        PERMISSIONS.VIEW_CLIENT_DASHBOARD,
    ];

    const adminPermissions = [
        PERMISSIONS.VIEW_CLIENT_MANAGEMENT,
        PERMISSIONS.CREATE_CLIENT,
        PERMISSIONS.VIEW_USER_MANAGEMENT,
        PERMISSIONS.VIEW_NOTIFICATION,
        PERMISSIONS.CREATE_USER,
        PERMISSIONS.CREATE_TEAM,
        PERMISSIONS.UPDATE_TEAM,
        PERMISSIONS.UPDATE_ROLE,
        PERMISSIONS.SEND_REMINDER,
        PERMISSIONS.EDIT_TEAM,
        PERMISSIONS.EDIT_CLIENT,
        PERMISSIONS.ASSIGN_USER_TO_REQUEST,
        PERMISSIONS.VIEW_REQUEST_DASHBOARD,
        PERMISSIONS.VIEW_TEAMS_MANAGEMENT,
        PERMISSIONS.VIEW_ROLES_MANAGEMENT,
        PERMISSIONS.VIEW_LOG_AUDIT_PAGE,
        PERMISSIONS.VIEW_MEMBERS_TEAM,
    ];

    const userDashboardPermissions = [
        PERMISSIONS.VIEW_REQUEST_DASHBOARD,
        PERMISSIONS.VIEW_NOTIFICATION,
        PERMISSIONS.ASSIGN_USER_TO_REQUEST,
        PERMISSIONS.VIEW_MEMBERS_TEAM,
    ];

    const developerTransitionPermissions = [
        PERMISSIONS.MOVE_REQUEST_TODO_TO_IN_PROGRESS,
        PERMISSIONS.MOVE_REQUEST_TODO_TO_READY_FOR_TESTING,
        PERMISSIONS.MOVE_REQUEST_IN_PROGRESS_TO_TODO,
        PERMISSIONS.MOVE_REQUEST_IN_PROGRESS_TO_READY_FOR_TESTING,
        PERMISSIONS.MOVE_REQUEST_READY_FOR_TESTING_TO_IN_PROGRESS,
        PERMISSIONS.MOVE_REQUEST_READY_FOR_TESTING_TO_TODO,
    ];

    const qaTransitionPermissions = [
        PERMISSIONS.MOVE_REQUEST_READY_FOR_TESTING_TO_PM_BA_APPROVAL,
        PERMISSIONS.MOVE_REQUEST_READY_FOR_TESTING_TO_TODO,

        PERMISSIONS.MOVE_REQUEST_PM_BA_APPROVAL_TO_READY_FOR_TESTING,
        PERMISSIONS.MOVE_REQUEST_PM_BA_APPROVAL_TO_TODO,

        PERMISSIONS.MOVE_REQUEST_TODO_TO_READY_FOR_TESTING,
        PERMISSIONS.MOVE_REQUEST_TODO_TO_PM_BA_APPROVAL,
    ];

    const pmBaTransitionPermissions = [
        PERMISSIONS.MOVE_REQUEST_PM_BA_APPROVAL_TO_DONE,
        PERMISSIONS.MOVE_REQUEST_PM_BA_APPROVAL_TO_TODO,
        PERMISSIONS.MOVE_REQUEST_DONE_TO_PM_BA_APPROVAL,
    ];

    await syncRolePermissions(
        roleIds.clientRole.id,
        idsByName(clientPermissions),
    );

    await syncRolePermissions(roleIds.superAdminRole.id, [
        ...idsByName(adminPermissions),
        ...idsByName(transitionPermissions),
    ]);

    await syncRolePermissions(roleIds.developerRole.id, [
        ...idsByName(userDashboardPermissions),
        ...idsByName(developerTransitionPermissions),
    ]);

    await syncRolePermissions(roleIds.qaRole.id, [
        ...idsByName(userDashboardPermissions),
        ...idsByName(qaTransitionPermissions),
    ]);

    await syncRolePermissions(roleIds.pmRole.id, [
        ...idsByName(userDashboardPermissions),
        ...idsByName(pmBaTransitionPermissions),
    ]);

    await syncRolePermissions(roleIds.baRole.id, [
        ...idsByName(userDashboardPermissions),
        ...idsByName(pmBaTransitionPermissions),
    ]);

    console.log('✅ Role permissions seeded');

    return permissions;
}

async function seedPages() {
    const pages = [
        'HOME',
        'DASHBOARD',
        'PRODUCT_LISTING',
        'PRODUCT_DETAILS',
        'SHOPPING_CART',
        'CHECKOUT',
        'USER_PROFILE',
        'SETTINGS',
        'ANALYTICS',
        'REPORTS',
        'CONTACTS',
        'PIPELINE',
        'EDITOR',
        'MEDIA_LIBRARY',
        'ORDERS',
        'INVOICES',
    ];

    await prisma.pages.createMany({
        data: pages.map((name) => ({ name })),
        skipDuplicates: true,
    });

    console.log('✅ Pages seeded');
}

async function seedTeams() {
    const teams = [
        { name: 'Back-End', color: '#3B82F6', icon: 'backend' },
        { name: 'Front-End', color: '#10B981', icon: 'frontend' },
        { name: 'Design', color: '#F59E0B', icon: 'design' },
    ];

    await prisma.teams.createMany({
        data: teams,
        skipDuplicates: true,
    });

    const frontendTeam = await prisma.teams.findUniqueOrThrow({
        where: { name: 'Front-End' },
    });

    console.log('✅ Teams seeded');

    return { frontendTeam };
}

async function seedRequestStatuses() {
    const toDoStatus = await prisma.requestStatus.upsert({
        where: { name: 'To Do' },
        update: {},
        create: { name: 'To Do' },
    });

    const inProgressStatus = await prisma.requestStatus.upsert({
        where: { name: 'In Progress' },
        update: {},
        create: { name: 'In Progress' },
    });

    const readyForTestingStatus = await prisma.requestStatus.upsert({
        where: { name: 'Ready For Testing' },
        update: {},
        create: { name: 'Ready For Testing' },
    });

    const pmBaApprovalStatus = await prisma.requestStatus.upsert({
        where: { name: 'PM BA Approval' },
        update: {},
        create: { name: 'PM BA Approval' },
    });

    const doneStatus = await prisma.requestStatus.upsert({
        where: { name: 'Done' },
        update: {},
        create: { name: 'Done' },
    });

    console.log('✅ Request statuses seeded');

    return {
        toDoStatus,
        inProgressStatus,
        readyForTestingStatus,
        pmBaApprovalStatus,
        doneStatus,
    };
}

async function seedTransitions(permissions: Record<string, { id: number }>) {
    const {
        toDoStatus,
        inProgressStatus,
        readyForTestingStatus,
        pmBaApprovalStatus,
        doneStatus,
    } = await seedRequestStatuses();

    await addTransition(
        toDoStatus.id,
        inProgressStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_TODO_TO_IN_PROGRESS].id,
    );

    await addTransition(
        inProgressStatus.id,
        toDoStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_IN_PROGRESS_TO_TODO].id,
    );

    await addTransition(
        inProgressStatus.id,
        readyForTestingStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_IN_PROGRESS_TO_READY_FOR_TESTING]
            .id,
    );

    await addTransition(
        readyForTestingStatus.id,
        inProgressStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_READY_FOR_TESTING_TO_IN_PROGRESS]
            .id,
    );

    await addTransition(
        toDoStatus.id,
        readyForTestingStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_TODO_TO_READY_FOR_TESTING].id,
    );

    await addTransition(
        readyForTestingStatus.id,
        toDoStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_READY_FOR_TESTING_TO_TODO].id,
    );

    await addTransition(
        readyForTestingStatus.id,
        pmBaApprovalStatus.id,
        permissions[
            PERMISSIONS.MOVE_REQUEST_READY_FOR_TESTING_TO_PM_BA_APPROVAL
        ].id,
    );

    await addTransition(
        pmBaApprovalStatus.id,
        readyForTestingStatus.id,
        permissions[
            PERMISSIONS.MOVE_REQUEST_PM_BA_APPROVAL_TO_READY_FOR_TESTING
        ].id,
    );

    await addTransition(
        pmBaApprovalStatus.id,
        doneStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_PM_BA_APPROVAL_TO_DONE].id,
    );

    await addTransition(
        doneStatus.id,
        pmBaApprovalStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_DONE_TO_PM_BA_APPROVAL].id,
    );

    await addTransition(
        toDoStatus.id,
        pmBaApprovalStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_TODO_TO_PM_BA_APPROVAL].id,
    );

    await addTransition(
        pmBaApprovalStatus.id,
        toDoStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_PM_BA_APPROVAL_TO_TODO].id,
    );

    await addTransition(
        toDoStatus.id,
        doneStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_TODO_TO_DONE].id,
    );

    await addTransition(
        doneStatus.id,
        toDoStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_DONE_TO_TODO].id,
    );

    await addTransition(
        inProgressStatus.id,
        pmBaApprovalStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_IN_PROGRESS_TO_PM_BA_APPROVAL].id,
    );

    await addTransition(
        pmBaApprovalStatus.id,
        inProgressStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_PM_BA_APPROVAL_TO_IN_PROGRESS].id,
    );

    await addTransition(
        inProgressStatus.id,
        doneStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_IN_PROGRESS_TO_DONE].id,
    );

    await addTransition(
        doneStatus.id,
        inProgressStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_DONE_TO_IN_PROGRESS].id,
    );

    await addTransition(
        readyForTestingStatus.id,
        doneStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_READY_FOR_TESTING_TO_DONE].id,
    );

    await addTransition(
        doneStatus.id,
        readyForTestingStatus.id,
        permissions[PERMISSIONS.MOVE_REQUEST_DONE_TO_READY_FOR_TESTING].id,
    );

    console.log('✅ Permission-based request transitions seeded');

    return {
        toDoStatus,
        inProgressStatus,
        readyForTestingStatus,
        pmBaApprovalStatus,
        doneStatus,
    };
}

async function seedUsersAndData() {
    const hashedPassword = await bcrypt.hash('12345678', 10);

    const {
        superAdminRole,
        clientRole,
        baRole,
        qaRole,
        developerRole,
        pmRole,
    } = await seedRoles();

    const permissions = await seedRolePermissions({
        superAdminRole,
        clientRole,
        baRole,
        qaRole,
        developerRole,
        pmRole,
    });

    await seedPages();

    const { frontendTeam } = await seedTeams();

    const statuses = await seedTransitions(permissions);

    const adminUser = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {},
        create: {
            email: 'admin@example.com',
            password: hashedPassword,
            phoneNumber: '0790000000',
            name: 'Admin User',
            roleId: superAdminRole.id,
            isFirstLogin: false,
        },
    });

    const developerUser = await prisma.user.upsert({
        where: { email: 'developer@example.com' },
        update: {},
        create: {
            email: 'developer@example.com',
            password: hashedPassword,
            phoneNumber: '0790000001',
            name: 'Developer User',
            roleId: developerRole.id,
            isFirstLogin: false,
            teams: {
                connect: [{ id: frontendTeam.id }],
            },
        },
    });

    const qaUser = await prisma.user.upsert({
        where: { email: 'qa@example.com' },
        update: {},
        create: {
            email: 'qa@example.com',
            password: hashedPassword,
            phoneNumber: '0790000002',
            name: 'QA User',
            roleId: qaRole.id,
            isFirstLogin: false,
            teams: {
                connect: [{ id: frontendTeam.id }],
            },
        },
    });

    const pmUser = await prisma.user.upsert({
        where: { email: 'pm@example.com' },
        update: {},
        create: {
            email: 'pm@example.com',
            password: hashedPassword,
            phoneNumber: '0790000003',
            name: 'PM User',
            roleId: pmRole.id,
            isFirstLogin: false,
            teams: {
                connect: [{ id: frontendTeam.id }],
            },
        },
    });

    const baUser = await prisma.user.upsert({
        where: { email: 'ba@example.com' },
        update: {},
        create: {
            email: 'ba@example.com',
            password: hashedPassword,
            phoneNumber: '0790000004',
            name: 'BA User',
            roleId: baRole.id,
            isFirstLogin: false,
            teams: {
                connect: [{ id: frontendTeam.id }],
            },
        },
    });

    const clientUser = await prisma.user.upsert({
        where: { email: 'client@example.com' },
        update: {},
        create: {
            email: 'client@example.com',
            password: hashedPassword,
            phoneNumber: '0790000005',
            name: 'Client User',
            roleId: clientRole.id,
            isFirstLogin: false,
            teams: {
                connect: [{ id: frontendTeam.id }],
            },
        },
    });

    const client = await prisma.client.upsert({
        where: { userId: clientUser.id },
        update: {},
        create: {
            projectName: 'Test Project',
            invitationStatus: invitationStatus.ACTIVE,
            userId: clientUser.id,
            teamId: frontendTeam.id,
        },
    });

    const homePage = await prisma.pages.findUnique({
        where: { name: 'HOME' },
    });

    const dashboardPage = await prisma.pages.findUnique({
        where: { name: 'DASHBOARD' },
    });

    const reportsPage = await prisma.pages.findUnique({
        where: { name: 'REPORTS' },
    });

    const selectedPages = [homePage, dashboardPage, reportsPage].filter(
        Boolean,
    );

    for (const page of selectedPages) {
        await prisma.clientPages.upsert({
            where: {
                clientId_pageName: {
                    clientId: client.id,
                    pageName: page!.name,
                },
            },
            update: {},
            create: {
                clientId: client.id,
                pageName: page!.name,
            },
        });
    }

    const existingRequest = await prisma.request.findFirst({
        where: {
            clientId: client.id,
            requestTitle: 'Checkout page button is not working',
        },
    });

    let request = existingRequest;

    if (!existingRequest) {
        request = await prisma.request.create({
            data: {
                requestType: Type.BUG,
                requestTitle: 'Checkout page button is not working',
                priority: Priority.HIGH,
                moreInformation:
                    'The submit order button does not respond on mobile devices.',
                clientId: client.id,
                statusId: statuses.toDoStatus.id,
            },
        });
    }

    console.log('✅ Users seeded');
    console.log('✅ Client seeded');
    console.log('✅ Client pages seeded');
    console.log('✅ Sample request seeded');
    console.log({
        adminUserId: adminUser.id,
        developerUserId: developerUser.id,
        qaUserId: qaUser.id,
        pmUserId: pmUser.id,
        baUserId: baUser.id,
        clientUserId: clientUser.id,
        clientId: client.id,
        requestId: request?.id ?? existingRequest?.id,
    });
}

async function main() {
    await seedUsersAndData();
}

main()
    .then(async () => {
        console.log('🚀 Seeding completed successfully');
        await prisma.$disconnect();
        await pool.end();
    })
    .catch(async (e) => {
        console.error('❌ Seeding failed:', e);
        await prisma.$disconnect();
        await pool.end();
        process.exit(1);
    });
