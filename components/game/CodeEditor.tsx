'use client';

import Editor from '@monaco-editor/react';
import { useRef } from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
}

export function CodeEditor({ value, onChange, readOnly = false }: CodeEditorProps) {
  const editorRef = useRef<any>(null);

  const handleEditorDidMount = (editor: any, monaco: any) => {
    editorRef.current = editor;

    // Регистрируем автодополнение для игровых функций
    monaco.languages.registerCompletionItemProvider('javascript', {
      provideCompletionItems: () => {
        const suggestions = [
          {
            label: 'up',
            kind: monaco.languages.CompletionItemKind.Function,
            insertText: 'up(${1:1})',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            documentation: 'Двигает кота вверх. Аргумент: количество шагов (число)'
          },
          {
            label: 'down',
            kind: monaco.languages.CompletionItemKind.Function,
            insertText: 'down(${1:1})',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            documentation: 'Двигает кота вниз. Аргумент: количество шагов (число)'
          },
          {
            label: 'left',
            kind: monaco.languages.CompletionItemKind.Function,
            insertText: 'left(${1:1})',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            documentation: 'Двигает кота влево. Аргумент: количество шагов (число)'
          },
          {
            label: 'right',
            kind: monaco.languages.CompletionItemKind.Function,
            insertText: 'right(${1:1})',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            documentation: 'Двигает кота вправо. Аргумент: количество шагов (число)'
          }
        ];
        return { suggestions };
      }
    });
  };

  return (
    <div className="border rounded-lg overflow-hidden">
      <Editor
        height="300px"
        defaultLanguage="javascript"
        theme="vs-dark"
        value={value}
        onChange={(val) => onChange(val || '')}
        options={{
          readOnly,
          minimap: { enabled: false },
          scrollbar: {
            vertical: 'auto',
            horizontal: 'auto',
            verticalScrollbarSize: 10,
            horizontalScrollbarSize: 10
          },
          fontSize: 14,
          lineNumbers: 'on',
          renderLineHighlight: 'all',
          automaticLayout: true,
          tabSize: 2,
          wordWrap: 'on'
        }}
        onMount={handleEditorDidMount}
      />
    </div>
  );
}
