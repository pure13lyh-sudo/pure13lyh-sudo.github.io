// Keep paper IDs stable so links to individual publications continue to work.
function arXiv(id) {
  return {
    shortName: `arXiv:${id}`,
    links: [{ label: "Paper PDF", url: `https://arxiv.org/pdf/${id}` }]
  };
}

window.PROFILE_CONTENT = {
  profile: {
    name: "Yunhe Li",
    handle: "yunhe.li",
    role: "CS PhD Candidate",
    intro: "I study post-training for LLMs, VLMs, and diffusion transformers. I also work on reinforcement learning and the mechanisms behind LLM behavior.",
    bio: [
      "I’m a PhD candidate in computer science at City University of Hong Kong. My research focuses on post-training for large language models (LLMs), vision-language models (VLMs), and diffusion transformers (DiTs)."
    ],
    affiliation: "City University of Hong Kong",
    contacts: [{ label: "Google Scholar", url: "https://scholar.google.com/citations?user=aMtUcbsAAAAJ&hl=en" }]
  },
  topics: [
    { id: "post-training", name: "Post-training", description: "How language, vision-language, and diffusion models learn after pretraining.", onHome: true },
    { id: "reinforcement-learning", name: "Reinforcement learning", description: "What agents learn from stepwise feedback and final outcomes.", onHome: true },
    { id: "llm-mechanisms", name: "LLM mechanisms", description: "How language models reason, track state, and use memory.", onHome: true },
    { id: "agent-evaluation", name: "Agent evaluation" },
    { id: "learning-theory", name: "Learning theory" },
    { id: "multimodal-learning", name: "Multimodal learning" },
    { id: "federated-learning", name: "Federated learning" }
  ],
  papers: [
    {
      id: "replay-audit", ...arXiv("2612.13153"), year: 2026,
      title: "Auditing the Value of Replay Preferences for Tool Routing in Language Agents",
      topics: ["agent-evaluation", "reinforcement-learning", "learning-theory"],
      authors: "Yunhe Li, Mengzhe Ruan, Hao Shi, Linqi Song",
      summary: "Two routers propose tool calls for the same request. We estimate the value of following replay from one randomized call per request. For our estimator, a summary retains full-history precision exactly when it identifies the unordered pair wherever replay and the baseline assign different probabilities to the calls.",
      figure: {
        kind: "routing", title: "One live call from a pair",
        caption: "The worker samples uniformly from the same pair in either proposal order."
      }
    },
    {
      id: "stable-counting", ...arXiv("2612.10530"), year: 2026,
      title: "Strict Stability Limits Reliable Counting with Test-Time Gradient Updates",
      topics: ["llm-mechanisms", "learning-theory"],
      authors: "Yunhe Li, Tao Jiang, Haoyu Zhang, Linqi Song",
      summary: "A strictly stable test-time training layer can alternate its prediction as an input repeats. We bound how often it can keep switching while maintaining a fixed positive readout margin. Counting and reset tasks probe the distinction between producing an alternating signal and retaining a reliable count.",
      figure: {
        kind: "steps", title: "A shrinking counting signal", steps: ["Repeat an input", "Update the state", "Read the sign"],
        caption: "Alternation can persist after the signal becomes too small to meet the readout margin."
      }
    },
    {
      id: "process-rewards", ...arXiv("2612.01277"), year: 2026,
      title: "The Price of Imperfect Process Rewards: Bias Floors and Finite-Budget Reversals",
      topics: ["post-training", "reinforcement-learning", "learning-theory"],
      authors: "Yunhe Li, Yuke Wang, Mengzhe Ruan, Hao Shi, Congliang Chen, Linqi Song",
      summary: "Should a learner use a reward at each step or wait for the final outcome? We identify task families where stepwise feedback gives lower worst-case regret at small rollout budgets. As the budget grows, outcome feedback overtakes a process reward model whose bias persists.",
      figure: {
        kind: "steps", title: "The feedback crossover", steps: ["Match the budget", "Compare feedback", "Track regret"],
        caption: "More rollouts reduce uncertainty in outcome feedback. They can leave a fixed error in a learned process reward."
      }
    },
    {
      id: "autoregressive-learning", ...arXiv("2611.40738"), year: 2026,
      title: "Square-Root Error Amplification in Proper Autoregressive Learning",
      topics: ["learning-theory"],
      authors: "Tao Jiang, Haoyu Zhang, Yunhe Li, Shaowei Cai",
      summary: "When an autoregressive model class misses the true distribution, how much error must an efficient learner accept? For a class of binary linear models, we give a polynomial-time learner whose error amplification grows at most with the square root of sequence length. A computational lower bound matches that rate in the worst case over dimensions.",
      figure: {
        kind: "steps", title: "From token fit to sequence error", steps: ["Model class", "Proper learner", "Sequence error"],
        caption: "The learner must return a model from the same class. Sequence length governs the worst-case cost of doing so efficiently."
      }
    },
    {
      id: "selfquant", ...arXiv("2611.40586"), year: 2026,
      title: "SelfQuant: How Language Models Quantize Themselves Under a Fixed Memory Budget",
      topics: ["llm-mechanisms"],
      authors: "Linghua Zhang, Yunhe Li",
      summary: "A frozen model inspects its own weights and writes mixed-precision configurations subject to a fixed byte budget. It evaluates each candidate against its original predictions on its own reasoning traces. On the model we studied, the selected checkpoint retained more math accuracy than uniform four-bit quantization.",
      figure: {
        kind: "steps", title: "Choosing where bits go", steps: ["Inspect weights", "Allocate bits", "Score on traces"],
        caption: "The model may spend extra bits on one group of weights if it saves enough bytes elsewhere."
      }
    },
    {
      id: "selfwrite", ...arXiv("2611.29513"), year: 2026,
      title: "Recursive Self-Editing: LLMs Program Their Own Weight Edits for Self-Improvement",
      topics: ["post-training", "llm-mechanisms"],
      authors: "Linghua Zhang, Yunhe Li",
      summary: "We let a language model inspect its activations and write a program that edits its own weights. Each candidate edit is tested on a hidden set of problems. An edit that improves the score can enter the model, which then proposes the next round of edits.",
      figure: {
        kind: "steps", title: "One round of self-editing", steps: ["Inspect traces", "Write an edit", "Test and merge"],
        caption: "The next round starts from the edited model and uses fresh training problems."
      }
    },
    {
      id: "demopsd", ...arXiv("2607.02502"), year: 2026,
      title: "DemoPSD: Disagreement-Modulated Policy Self-Distillation",
      topics: ["post-training", "reinforcement-learning"],
      authors: "Yunhe Li, Hao Shi, Wenhao Liu, Mengzhe Ruan, Hanxu Hou, Zhongxiang Dai, Shuang Qiu, Linqi Song",
      summary: "During self-distillation, the teacher can see information that the student will lack at test time. DemoPSD adjusts how much the student follows the teacher at each token. When their predictions diverge, the update puts more weight on the student’s distribution and preserves room for exploration.",
      figure: {
        kind: "steps", title: "Selective teacher guidance", steps: ["Compare predictions", "Weight the teacher", "Update the student"],
        caption: "Token-level disagreement sets the weight in a geometric blend of teacher and student probabilities."
      }
    },
    {
      id: "reasonalloc", ...arXiv("2606.11164"), year: 2026,
      title: "ReasonAlloc: Hierarchical Decoding-Time KV Cache Budget Allocation for Reasoning Models",
      topics: ["llm-mechanisms"],
      authors: "Wenhao Liu, Hao Shi, Yunhe Li, Weizhi Fei, Xiangyuan Wang, Mengzhe Ruan, Hanxu Hou, Peisong Wang, Linqi Song, Shuang Qiu",
      summary: "Attention layers and heads differ in how much context they need during long reasoning runs. ReasonAlloc assigns cache space to layers using offline measurements, then redistributes that space across heads as decoding proceeds. It improves math reasoning under tight cache budgets without additional model training.",
      figure: {
        kind: "steps", title: "Two levels of cache allocation", steps: ["Fix the budget", "Size each layer", "Allocate to heads"],
        caption: "Layers receive their budgets before decoding. Heads share each layer’s budget according to their current use of context."
      }
    },
    {
      id: "dit-routing", ...arXiv("2605.20708"), shortName: "NeurIPS", year: 2026,
      title: "Rethinking Cross-Layer Information Routing in Diffusion Transformers",
      topics: ["multimodal-learning", "post-training"],
      authors: "Chao Xu, Maohua Li, Qirui Li, Yixuan Xu, Yanke Zhou, Yunhe Li, Cuifeng Shen, Hanlin Tang, Kan Liu, Tao Lan, Lin Qu, Shao-Qun Zhang",
      summary: "We track how signals and gradients travel across layers in diffusion transformers. Diffusion-Adaptive Routing lets each layer combine earlier outputs with weights that depend on the denoising timestep. It reaches a target image quality in fewer training iterations and can also be applied during fine-tuning.",
      figure: {
        kind: "steps", title: "Routing across depth", steps: ["Earlier layers", "Timestep weights", "Layer input"],
        caption: "The same set of earlier outputs can contribute differently at different denoising steps."
      }
    },
    {
      id: "deepinsight", ...arXiv("2604.16278"), year: 2026,
      title: "Learning to Reason with Insight for Informal Theorem Proving",
      topics: ["post-training", "reinforcement-learning"],
      authors: "Yunhe Li, Hao Shi, Bowen Deng, Wei Wang, Mengzhe Ruan, Hanxu Hou, Zhongxiang Dai, Siyang Gao, Chao Wang, Shuang Qiu, Linqi Song",
      summary: "A model can write familiar proof steps yet miss the idea that solves the problem. DeepInsight organizes training examples around the central technique, proof sketch, and full proof. We combine staged supervised training with policy optimization that rewards identifying and using the right technique.",
      figure: {
        kind: "steps", title: "The structure of a proof", steps: ["Key technique", "Proof sketch", "Full proof"],
        caption: "The dataset records all three levels so that training can give credit for an insight as well as the completed proof."
      }
    },
    {
      id: "dsa-tokenizer", ...arXiv("2601.09239"), year: 2026,
      title: "DSA-Tokenizer: Disentangled Semantic-Acoustic Tokenization via Flow Matching-based Hierarchical Fusion",
      topics: ["multimodal-learning"],
      authors: "Hanlin Zhang, Daxin Tan, Dehua Tao, Xiao Chen, Haochen Tan, Yunhe Li, Yuchen Cao, Linqi Song",
      summary: "DSA-Tokenizer represents what someone says separately from how it sounds. Speech recognition supervises the semantic tokens, while reconstruction trains the acoustic tokens. A hierarchical flow-matching decoder combines the two streams to generate speech.",
      figure: {
        kind: "steps", title: "Content and sound", steps: ["Encode speech", "Separate token streams", "Synthesize audio"],
        caption: "The decoder combines linguistic content and acoustic style, allowing the two to come from different utterances."
      }
    },
    {
      id: "ota-federated-learning", shortName: "IEEE ICPADS", year: 2024,
      title: "Optimal Power Control for Over-the-Air Federated Learning with Gradient Compression",
      topics: ["federated-learning"],
      authors: "Mengzhe Ruan, Yunhe Li, Weizhou Zhang, Linqi Song, Weitao Xu",
      summary: "Wireless devices can send compressed gradients simultaneously, but fading and noise distort their sum. We optimize transmit power with the compression error in mind. In simulations, this improves convergence over uniform power and channel inversion.",
      figure: {
        kind: "steps", title: "Sending compressed updates", steps: ["Compress gradients", "Set transmit power", "Aggregate over air"],
        caption: "Power control accounts for both compression and the wireless channel before the server uses the combined update."
      },
      links: [{ label: "PDF via IEEE (sign-in)", url: "https://ieeexplore.ieee.org/document/10763722/" }]
    }
  ]
};
