import { useEffect } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Code2,
  Link as LinkIcon,
  Minus,
} from 'lucide-react';

type Props = {
  value: string;
  onChange: (html: string) => void;
};

export default function RichTextEditor({ value, onChange }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({ openOnClick: false, autolink: true }),
      Placeholder.configure({ placeholder: 'Provide additional details...' }),
    ],
    content: value || '',
    editorProps: {
      attributes: {
        class:
          'min-h-[140px] rounded-b-2xl border border-t-0 border-gray-300 px-4 py-3 focus:outline-none [&_a]:text-blue-600 [&_a]:underline [&_a]:underline-offset-2',
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML()) {
      editor.commands.setContent(value || '', { emitUpdate: false });
    }
  }, [value, editor]);

  if (!editor) return null;

  const setLink = () => {
    const prev = editor.getAttributes('link').href as string | undefined;
    const url = window.prompt('Enter URL', prev || 'https://');
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().unsetLink().run();
      return;
    }
    editor.chain().focus().setLink({ href: url, target: '_blank' }).run();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1 rounded-t-2xl border border-gray-300 border-b-0 bg-slate-50 px-2 py-2">
        <button
          type="button"
          title="Bold"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`rounded-md p-2 transition ${
            editor.isActive('bold')
              ? 'bg-blue-600 text-white'
              : 'text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Bold size={16} />
        </button>
        <button
          type="button"
          title="Italic"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`rounded-md p-2 transition ${
            editor.isActive('italic')
              ? 'bg-blue-600 text-white'
              : 'text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Italic size={16} />
        </button>
        <button
          type="button"
          title="Underline"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={`rounded-md p-2 transition ${
            editor.isActive('underline')
              ? 'bg-blue-600 text-white'
              : 'text-slate-700 hover:bg-slate-200'
          }`}
        >
          <UnderlineIcon size={16} />
        </button>
        <button
          type="button"
          title="Inline code"
          onClick={() => editor.chain().focus().toggleCode().run()}
          className={`rounded-md p-2 transition ${
            editor.isActive('code')
              ? 'bg-blue-600 text-white'
              : 'text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Code2 size={16} />
        </button>

        <span className="mx-1 h-5 w-px bg-slate-300" />

        <button
          type="button"
          title="Link"
          onClick={setLink}
          className={`rounded-md p-2 transition ${
            editor.isActive('link')
              ? 'bg-blue-600 text-white'
              : 'text-slate-700 hover:bg-slate-200'
          }`}
        >
          <LinkIcon size={16} />
        </button>
      
        <button
          type="button"
          title="Horizontal line"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          className="rounded-md p-2 text-slate-700 transition hover:bg-slate-200"
        >
          <Minus size={16} />
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
