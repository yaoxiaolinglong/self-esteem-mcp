#!/usr/bin/env node

/**
 * 自尊水平测试 MCP Server
 * 10道温暖题目 · Rosenberg风格 · 朋友式鼓励报告
 *
 * 用法: npx -y self-esteem-mcp
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { questions } from './questions.js';
import { calculateResult } from './calculator.js';

const server = new Server(
  { name: 'selfesteem-mcp-server', version: '1.0.0' },
  { capabilities: { tools: {} } },
);

// ==================== List tools ====================

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'start_selfesteem_test',
      description: `开始自尊水平测试！一共${questions.length}道温暖题目，像朋友聊天一样轻松。每道题回答 1-4 分，没有对错，只有你和自己的一场温柔对话。`,
      inputSchema: {
        type: 'object',
        properties: {},
        required: [],
      },
    },
    {
      name: 'answer_question',
      description: '提交当前问题的答案（1-4分），获取下一题或完成提示。',
      inputSchema: {
        type: 'object',
        properties: {
          session: {
            type: 'object',
            description: '测试会话状态',
            properties: {
              answers: { type: 'array', items: { type: 'object', properties: { questionId: { type: 'number' }, score: { type: 'number' } } } },
              currentQuestionIndex: { type: 'number' },
            },
            required: ['answers', 'currentQuestionIndex'],
          },
          score: {
            type: 'number',
            description: '1=很不符合, 2=不太符合, 3=比较符合, 4=非常符合',
            minimum: 1,
            maximum: 4,
          },
        },
        required: ['session', 'score'],
      },
    },
    {
      name: 'get_progress',
      description: '看看你做了多少题了，还差几题就能看到你的专属鼓励报告啦。',
      inputSchema: {
        type: 'object',
        properties: {
          session: {
            type: 'object',
            properties: {
              answers: { type: 'array' },
              currentQuestionIndex: { type: 'number' },
            },
            required: ['answers', 'currentQuestionIndex'],
          },
        },
        required: ['session'],
      },
    },
    {
      name: 'calculate_selfesteem_result',
      description: `做完所有${questions.length}题后，获取你的自尊水平报告！包含你的总分、自尊层级、专属鼓励和一条温暖的陪伴建议。`,
      inputSchema: {
        type: 'object',
        properties: {
          session: {
            type: 'object',
            properties: {
              answers: { type: 'array' },
              currentQuestionIndex: { type: 'number' },
            },
            required: ['answers', 'currentQuestionIndex'],
          },
        },
        required: ['session'],
      },
    },
  ],
}));

// ==================== Call tool ====================

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    // --- start_selfesteem_test ---
    if (name === 'start_selfesteem_test') {
      const session = { answers: [] as { questionId: number; score: number }[], currentQuestionIndex: 0 };

      return {
        content: [{
          type: 'text', text: JSON.stringify({
            message: `哇，你来了！自尊水平测试正式开始——一共 ${questions.length} 道题，不用紧张，这不是考试，更像是和一个懂你的朋友聊聊天。`,
            aboutTheTest: '每道题请根据你的真实感受打分：1=很不符合 · 2=不太符合 · 3=比较符合 · 4=非常符合。没有对错，只有最真实的你。',
            currentQuestion: {
              index: 1,
              total: questions.length,
              question: questions[0],
            },
            session,
          }, null, 2),
        }],
      };
    }

    // --- answer_question ---
    if (name === 'answer_question') {
      const session = (args?.session ?? { answers: [], currentQuestionIndex: 0 }) as any;
      const score = Number(args?.score ?? 3);

      const currentQ = questions[session.currentQuestionIndex];
      const updatedSession = {
        ...session,
        answers: [...session.answers, { questionId: currentQ.id, score }],
        currentQuestionIndex: session.currentQuestionIndex + 1,
      };

      // 完成了吗
      if (updatedSession.currentQuestionIndex >= questions.length) {
        return {
          content: [{
            type: 'text', text: JSON.stringify({
              message: `太厉害了！${questions.length} 道题全部答完！你已经勇敢地面对了自己，不管结果如何，这个过程本身就值得一个温暖的拥抱。`,
              completed: true,
              progress: { answered: updatedSession.answers.length, total: questions.length },
              session: updatedSession,
              nextStep: '现在就用 calculate_selfesteem_result 来看看你的自尊报告吧～准备好了吗？',
            }, null, 2),
          }],
        };
      }

      // 中间鼓励
      const nextQ = questions[updatedSession.currentQuestionIndex];
      const progressPct = Math.round(updatedSession.currentQuestionIndex / questions.length * 100);
      const encouragement = progressPct < 30
        ? '好的开始！放轻松，你做得很好～'
        : progressPct < 60
        ? '已经过半了！你比想象中更勇敢，继续跟随内心的声音就好～'
        : progressPct < 90
        ? '快要做完啦！你对自己真坦诚，这种诚实特别珍贵～'
        : '最后冲刺！你已经很了不起了，再坚持一下下就好～';

      return {
        content: [{
          type: 'text', text: JSON.stringify({
            message: encouragement,
            progress: {
              answered: updatedSession.answers.length,
              total: questions.length,
              percentage: Math.round(updatedSession.answers.length / questions.length * 100),
            },
            nextQuestion: {
              index: updatedSession.currentQuestionIndex + 1,
              total: questions.length,
              question: nextQ,
            },
            session: updatedSession,
          }, null, 2),
        }],
      };
    }

    // --- get_progress ---
    if (name === 'get_progress') {
      const session = (args?.session ?? { answers: [], currentQuestionIndex: 0 }) as any;
      const answered = session.answers?.length ?? 0;
      const pct = Math.round(answered / questions.length * 100);

      return {
        content: [{
          type: 'text', text: JSON.stringify({
            answered,
            total: questions.length,
            percentage: pct,
            remaining: questions.length - answered,
            vibes: pct === 0
              ? '还没开始呢，用 start_selfesteem_test 来开启这段温暖的自我对话吧！'
              : pct === 100
              ? '全部答完啦！快用 calculate_selfesteem_result 来看看你的专属鼓励报告～'
              : `你已经完成了 ${pct}%！很棒哟，还剩 ${questions.length - answered} 题，慢慢来～`,
          }, null, 2),
        }],
      };
    }

    // --- calculate_selfesteem_result ---
    if (name === 'calculate_selfesteem_result') {
      const session = (args?.session ?? { answers: [], currentQuestionIndex: 0 }) as any;

      if (!session.answers || session.answers.length < questions.length) {
        return {
          content: [{
            type: 'text', text: JSON.stringify({
              error: '报告还没准备好呢～再回答几题就可以啦！每一道题都是值得认真对待的，不着急。',
              progress: { answered: session.answers?.length ?? 0, total: questions.length },
            }, null, 2),
          }],
          isError: true,
        };
      }

      const result = calculateResult(session.answers);

      return {
        content: [{
          type: 'text', text: JSON.stringify({
            message: '你的自尊水平报告已经生成！这不是一个"诊断"，而是一面温柔的镜子——帮你看到你已经很棒的地方，也看到你可以对自己再好一点的地方。',
            result: {
              level: result.level,
              levelName: result.levelName,
              levelEmoji: result.levelEmoji,
              totalScore: result.totalScore,
              description: result.description,
              cheers: result.cheers,
              advice: result.advice,
            },
            finalThought: '自尊不是天生的，是你每天对自己说"我还不错"慢慢养出来的。不管今天的结果是什么，请你记得：你本来就很好——不是"变好"之后才好，是现在的你就已经足够好。谢谢你来做这个测试，今天起请对自己好一点，因为你值得。',
          }, null, 2),
        }],
      };
    }

    return { content: [{ type: 'text', text: JSON.stringify({ error: '未知工具' }) }], isError: true };
  } catch (error) {
    return {
      content: [{ type: 'text', text: JSON.stringify({ error: error instanceof Error ? error.message : '未知错误' }) }],
      isError: true,
    };
  }
});

// ==================== 启动 ====================

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('🌱 Self-Esteem MCP Server running on stdio');
}
main().catch((error) => { console.error('Server error:', error); process.exit(1); });
