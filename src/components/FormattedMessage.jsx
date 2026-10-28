import React from 'react';
import { InlineMath, BlockMath } from 'react-katex';

const FormattedMessage = ({ content }) => {
  if (!content) return null;

  // 1. Split the text by block math: $$ ... $$
  const blockParts = content.split(/(\$\$[\s\S]*?\$\$)/g);

  return (
    <div style={{ lineHeight: '1.6', color: 'var(--text-main)' }}>
      {blockParts.map((part, index) => {
        // If the part is a block math equation
        if (part.startsWith('$$') && part.endsWith('$$')) {
          const mathString = part.slice(2, -2); // Remove the $$ symbols
          return <BlockMath key={index} math={mathString} />;
        }

        // 2. Otherwise, split the remaining text by inline math: $ ... $
        const inlineParts = part.split(/((?<!\\)\$[\s\S]*?(?<!\\)\$)/g);
        
        return (
          <span key={index}>
            {inlineParts.map((inlinePart, inlineIndex) => {
              // If the part is an inline math equation
              if (inlinePart.startsWith('$') && inlinePart.endsWith('$')) {
                const mathString = inlinePart.slice(1, -1); // Remove the $ symbols
                return <InlineMath key={inlineIndex} math={mathString} />;
              }
              // Normal text (Optional: you can safely inject line breaks here)
              return (
                <span key={inlineIndex}>
                  {inlinePart.replace(/\\\$/g, '$').split('\n').map((line, lineIndex, array) => {
                    // Simple bold markdown parser: **text**
                    const boldParts = line.split(/(\*\*[\s\S]*?\*\*)/g);
                    return (
                      <React.Fragment key={lineIndex}>
                        {boldParts.map((bPart, bIndex) => {
                          if (bPart.startsWith('**') && bPart.endsWith('**')) {
                            return <strong key={bIndex}>{bPart.slice(2, -2)}</strong>;
                          }
                          return <span key={bIndex}>{bPart}</span>;
                        })}
                        {lineIndex < array.length - 1 && <br />}
                      </React.Fragment>
                    );
                  })}
                </span>
              );
            })}
          </span>
        );
      })}
    </div>
  );
};

export default FormattedMessage;
