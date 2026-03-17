import { Elysia } from 'elysia';

const app = new Elysia()
  .post('/monday-webhook', ({ body, set }) => {
    // 1. Handle Monday.com's initial verification challenge
    if (body && typeof body === 'object' && 'challenge' in body) {
      console.log('✅ Received Monday.com verification challenge');
      // Monday.com expects the challenge string back in a JSON object
      return { challenge: body.challenge };
    }

    // 2. Handle actual webhook events
    if (body && typeof body === 'object' && 'event' in body) {
      const event = body.event as any;
      console.log('🔔 Received webhook event from Monday.com:');
      console.log(`Event Type: ${event.type}`);
      console.log(`User ID: ${event.userId}`);
      console.log(`Board ID: ${event.boardId}`);
      
      // TODO: Map Monday.com event data to PEAK Account API payload
      // Example: If an item is created in Monday, format the data 
      // and make a POST request to PEAK's Create Contact or Create Invoice endpoint
      
      set.status = 200;
      return { status: 'success', message: 'Event received' };
    }

    // Handle unexpected payloads
    set.status = 400;
    return { error: 'Invalid webhook payload' };
  })
  .listen(3000);

console.log(`🦊 Webhook receiver is running at ${app.server?.hostname}:${app.server?.port}`);