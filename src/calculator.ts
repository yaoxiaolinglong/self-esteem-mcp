import { Answer, TestResult } from './types.js';
import { questions } from './questions.js';

interface LevelProfile {
  level: string;
  levelName: string;
  levelEmoji: string;
  description: string;
  cheers: string;
  advice: string;
}

const levelProfiles: Record<string, LevelProfile> = {
  low: {
    level: 'low',
    levelName: '正在生长的自尊',
    levelEmoji: '🌱',
    description:
      '你目前的自尊水平偏低，但这不意味着你"不好"——恰恰相反，这说明你有一颗很敏感很柔软的心，你对世界和他人的感受力很强。只是你习惯把温柔给了别人，忘了留一份给自己。自尊不是恒定不变的数值，它更像一棵植物，需要你每天浇一点水。你现在看到的不是一个"不够好的自己"，而是一个"正在生长的自己"。',
    cheers:
      '你知道吗？能意识到"我对自己的评价偏低"这件事本身，就是一种很了不起的觉察力。很多人在自我怀疑里待了一辈子都没意识到这个问题，而你已经站在了"想对自己好一点"的起点上。这本身就是进步。你并不差——你只是把自己的评分标准定得太高了。给自己放个假，允许自己"没那么完美"也是被允许的，甚至是受欢迎的。你值得被自己善待——就从今天开始。',
    advice:
      '每天找一个很小很小的事情夸自己一次。比如"我今天按时起床了"或者"我把泡面煮得刚刚好"。一开始会觉得别扭，没关系，别扭也要夸。把这些夸夸记下来，一周后回头看看，你会发现原来你有那么多值得被肯定的小瞬间。另外，试着对镜子里的自己笑一下——不是"检查仪容"的那种笑，而是"嘿你好呀"的那种笑。刚开始可能笑得很尴尬，但坚持三天，你会发现那个人还挺可爱的。',
  },
  normal: {
    level: 'normal',
    levelName: '稳稳当当的自尊',
    levelEmoji: '🏠',
    description:
      '你的自尊水平处于健康的中间地带——你不盲目自信，也不妄自菲薄。你能看到自己的优点，也能坦然接受自己的不足。你偶尔会怀疑自己，但那更像是"出门前检查一下门锁好了没"式的理性确认，而不是无休止的自我攻击。你对自己有一种"差不多得了"的宽容，这种心态其实是很多人都羡慕不来的天赋。你不是完美的，但你是完整的——而完整比完美重要得多。',
    cheers:
      '你知道吗？"平凡而稳定"其实是一种非常高级的状态。你不用每天鸡血满满地给自己打气，你也不用深陷自我否定的泥潭——你就在一个刚刚好的位置，抬头能看到更好的自己，回头能看到已经走过的路。这种稳定感是你自己修来的，是无数个普通日子里你对自己说"没事的""没关系""再试一次"慢慢积累出来的。你对自己有一种朴素的信任，而这种信任是世界上最值钱的东西之一。',
    advice:
      '你已经处在一个很舒适的区间，接下来可以试试做一件你一直想做但觉得"我还不配"或者"我还没准备好"的事情。不需要很大——比如把自己写的文字发到网上、报名学一个一直想学的技能、主动约那个你觉得很厉害的人喝杯咖啡。你对自己的评价已经足够客观了，现在你值得去迈出那一步——因为你不是"终于配得上了"，你一直就配得上，只是以前没告诉过自己。',
  },
  high: {
    level: 'high',
    levelName: '闪闪发光的自尊',
    levelEmoji: '☀️',
    description:
      '你的自尊水平偏高——这意味着你对自己有一种真诚的、健康的认可。你知道自己的价值，你不会因为别人的评价而轻易动摇，你相信"我很好"不是一句口号而是一个事实。你身上有一种让人舒服的自信：不张扬、不傲慢，只是稳稳地站在那里，自带一种"我挺好的，你也挺好的"的气场。这种状态不是天生的，是你用对自己的善意和耐心一点一点养出来的。',
    cheers:
      '你太棒了！而且你知道吗？你的"棒"不仅仅体现在你对自己的评价上——还体现在你对这个世界的影响力上。一个真正喜欢自己的人，会不自觉地让周围的人也感到安全、被接纳。你就是那种"跟你在一起的时候我会觉得我也挺好的"的朋友。你不是在炫耀什么，你只是在展示一种可能：原来一个人可以既不自大又不自卑地活着，而且活得很好。请继续保持这种光芒，这个世界需要更多像你这样的人。',
    advice:
      '你的自尊已经像一棵大树一样扎下了根，接下来可以考虑"授粉"——帮助身边的人也找到他们的价值感。你可以试试真诚地夸一下身边的人，告诉他们你看到的他们的闪光点。因为你有健康的自我认知，你的赞美会特别有分量——别人会听进去的。同时，偶尔也允许自己有"我今天什么都不想做"的日子——高自尊不是永远在高处，而是掉下来的时候你知道怎么爬回去。你已经掌握了这个技能，偶尔掉下来歇歇也没关系。',
  },
};

export function calculateResult(answers: Answer[]): TestResult {
  // 反向计分：对reverseScore=true的题目，转化1↔4, 2↔3
  let totalScore = 0;
  for (const a of answers) {
    const q = questions[a.questionId - 1];
    if (!q) continue;
    let score = a.score;
    if (q.reverseScore) {
      score = 5 - score; // 1→4, 2→3, 3→2, 4→1
    }
    totalScore += score;
  }

  // 总分范围 10-40
  let level: string;
  if (totalScore <= 20) {
    level = 'low';
  } else if (totalScore <= 30) {
    level = 'normal';
  } else {
    level = 'high';
  }

  const profile = levelProfiles[level];

  return {
    level: profile.level,
    levelName: profile.levelName,
    levelEmoji: profile.levelEmoji,
    totalScore,
    description: profile.description,
    cheers: profile.cheers,
    advice: profile.advice,
  };
}
