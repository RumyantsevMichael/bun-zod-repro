// Crash attempt (max graph surface): zod v4 schemas + many langchain/langgraph entrypoints.

import { ChatAnthropic } from '@langchain/anthropic';
import { BaseMessage, HumanMessage } from '@langchain/core/messages';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { RunnableLambda } from '@langchain/core/runnables';
import { tool } from '@langchain/core/tools';
import {
  Annotation,
  MessagesAnnotation,
  StateGraph,
} from '@langchain/langgraph';
import { z } from 'zod';
import { NumberHeavy, StringHeavy } from './schemas-a.ts';
import { ListSchema, UnionSchema } from './schemas-b.ts';
import { DeepUnion, NestedConfig } from './schemas-c.ts';
import { ApiSchema, StateSchema } from './schemas-d.ts';

const myTool = tool(async ({ port }: { port: number }) => `port: ${port}`, {
  name: 'listen',
  description: 'test',
  schema: z.object({ port: z.number() }),
});

console.log('NumberHeavy:', NumberHeavy.parse({ port: 3000, name: 'x' }).port);
console.log(
  'StringHeavy:',
  StringHeavy.parse({ host: 'localhost', name: 'y' }).host,
);
console.log('ListSchema:', ListSchema.parse({}).tags);
console.log('UnionSchema:', UnionSchema.parse({ value: 5 }).value);
console.log(
  'NestedConfig:',
  NestedConfig.parse({ server: { port: 8080 }, features: {} }).mode,
);
console.log('DeepUnion:', DeepUnion.parse({ type: 'num', val: 1 }).type);
console.log('ApiSchema:', ApiSchema.parse({ endpoints: [] }).rateLimit);
console.log('StateSchema:', StateSchema.parse({}).status);
console.log(
  'lc:',
  typeof StateGraph,
  typeof MessagesAnnotation,
  typeof Annotation,
  typeof ChatPromptTemplate,
  typeof RunnableLambda,
  typeof BaseMessage,
  typeof HumanMessage,
);
console.log('Tool:', myTool.name, typeof ChatAnthropic);
