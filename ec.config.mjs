// Expressive Code settings. One addition: a code fence with the language `chat` is an input to the AI chat.
// It gets the same terminal frame as a console block (title bar, copy button), wraps long lines, and carries the
// class `ec-chat`, which src/styles/chat-frame.css colors. The language is plain text underneath.
import { defineEcConfig, definePlugin } from 'astro-expressive-code';

const chatBlocks = new WeakSet();

const chatFrame = definePlugin({
  name: 'Chat frame',
  hooks: {
    preprocessLanguage: ({ codeBlock }) => {
      if (codeBlock.language !== 'chat') return;
      chatBlocks.add(codeBlock);
      codeBlock.language = 'text';
      codeBlock.props.frame = 'terminal';
      codeBlock.props.wrap = true;
    },
    postprocessRenderedBlock: ({ codeBlock, renderData }) => {
      if (!chatBlocks.has(codeBlock)) return;
      const figure = renderData.blockAst;
      const cls = figure.properties.className;
      figure.properties.className = [...(Array.isArray(cls) ? cls : cls ? [String(cls)] : []), 'ec-chat'];
    },
  },
});

export default defineEcConfig({
  plugins: [chatFrame],
});
