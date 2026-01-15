import amqplib from "amqplib";
import { logger } from "./logger.js";

const url = process.env.RABBITMQ_URL;

let channelPromise: Promise<amqplib.Channel> | null = null;

async function getChannel(): Promise<amqplib.Channel> {
  if (!url) throw new Error("RABBITMQ_URL not set");
  if (!channelPromise) {
    channelPromise = (async () => {
      const conn = await amqplib.connect(url);
      const ch = await conn.createChannel();
      await ch.assertExchange("avtorus.events", "topic", { durable: true });
      return ch;
    })();
  }
  return channelPromise;
}

export async function publishLeadCreated(payload: any): Promise<void> {
  if (!url) return; // optional
  try {
    const ch = await getChannel();
    const rk = "lead.created";
    ch.publish("avtorus.events", rk, Buffer.from(JSON.stringify(payload)), { contentType: "application/json" });
  } catch (e) {
    logger.warn("RabbitMQ publish failed", { e: String(e) });
  }
}
