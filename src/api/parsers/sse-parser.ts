export interface SSEMessage {
  event?: string;
  data: string;
  id?: string;
  retry?: number;
}

export class SSEParser {
  private buffer = '';

  parse(chunk: string): SSEMessage[] {
    this.buffer += chunk;
    const messages: SSEMessage[] = [];
    const parts = this.buffer.split('\n\n');
    
    // Keep the last incomplete part in the buffer
    this.buffer = parts.pop() || '';

    for (const part of parts) {
      if (!part.trim()) continue;
      
      const message: SSEMessage = { data: '' };
      const lines = part.split('\n');
      
      for (const line of lines) {
        if (line.startsWith('data:')) {
          message.data = line.slice(5).trim();
        } else if (line.startsWith('event:')) {
          message.event = line.slice(6).trim();
        } else if (line.startsWith('id:')) {
          message.id = line.slice(3).trim();
        } else if (line.startsWith('retry:')) {
          message.retry = parseInt(line.slice(6).trim(), 10);
        }
      }
      
      if (message.data) {
        messages.push(message);
      }
    }

    return messages;
  }

  reset() {
    this.buffer = '';
  }
}
