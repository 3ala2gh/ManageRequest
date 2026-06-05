import {
    ConnectedSocket,
    MessageBody,
    WebSocketGateway,
    WebSocketServer,
    OnGatewayConnection,
    OnGatewayDisconnect,
    SubscribeMessage,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
    cors: {
        origin: true,
        credentials: true,
    },
})
export class RequestsGateway {
    @WebSocketServer()
    server!: Server;

    @SubscribeMessage('join-user')
    handleJoinUser(
        @ConnectedSocket() client: Socket,
        @MessageBody() payload: { userId?: number },
    ) {
        const userId = payload?.userId;
        if (Number.isInteger(userId) && userId! > 0) {
            client.join(`user-${userId}`);
        }
    }

    emitRequestStatusChangedToUsers(
        userIds: number[],
        payload: {
            requestId: number;
            statusId: number;
            statusName: string;
            clientId: number;
            teamId: number;
            changedByUserId: number;
        },
    ) {
        for (const userId of userIds) {
            this.server
                .to(`user-${userId}`)
                .emit('request-status-changed', payload);
        }
    }

    emitNotificationToUsers(
        userIds: number[],
        payload: {
            title: string;
            message: string;
            requestId?: number;
        },
    ) {
        for (const userId of userIds) {
            this.server
                .to(`user-${userId}`)
                .emit('notification-created', payload);
        }
    }
}
