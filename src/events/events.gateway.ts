import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  // Called when a task is updated or completed
  notifyTaskUpdated(taskId: string, stageId: string) {
    this.server.emit('taskUpdated', { taskId, stageId });
  }

  // Called when a task is created
  notifyTaskCreated(task: any) {
    this.server.emit('taskCreated', task);
  }
}
