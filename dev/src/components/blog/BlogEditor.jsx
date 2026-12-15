import { useCallback, useEffect, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  Heading2,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Undo2,
} from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/schedule.js';

const MEDIA_URL = `${API_URL}/api/blogs/media`;
const AlignedImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      align: {
        default: 'center',
        parseHTML: (element) => element.closest('figure')?.getAttribute('data-align') || 'center',
        renderHTML: () => ({}),
      },
      caption: {
        default: '',
        parseHTML: (element) => element.closest('figure')?.querySelector('figcaption')?.textContent || '',
        renderHTML: () => ({}),
      },
    };
  },
  parseHTML() {
    return [
      { tag: 'figure[data-align] img[src]' },
      { tag: 'img[src]' },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    const { align = 'center', caption = '', ...imageAttributes } = HTMLAttributes;
    return [
      'figure',
      { 'data-align': align },
      ['img', imageAttributes],
      ...(caption ? [['figcaption', {}, caption]] : []),
    ];
  },
});

export default function BlogEditor({ content, onChange, onError, authToken }) {
  const fileInput = useRef(null);
  const editorRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const uploadImage = useCallback(async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onError('Choose an image file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    try {
      const { data } = await axios.post(MEDIA_URL, formData, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      editorRef.current?.chain().focus().setImage({ src: data.url, alt: file.name, align: 'center' }).run();
      onError('');
    } catch (error) {
      onError(error.response?.data?.error || `Image upload failed: ${error.message}`);
    } finally {
      setUploading(false);
    }
  }, [authToken, onError]);

  const editor = useEditor({
    extensions: [
      StarterKit,
      AlignedImage.configure({ inline: false, allowBase64: false }),
      Link.configure({ openOnClick: false, autolink: true }),
    ],
    content: content || '<p></p>',
    editorProps: {
      attributes: {
        class: 'tiptap-content min-h-[360px] px-5 py-4 text-stone-800 outline-none',
      },
      handleDrop: (_view, event) => {
        const file = Array.from(event.dataTransfer?.files || [])
          .find((item) => item.type.startsWith('image/'));
        if (!file) return false;
        event.preventDefault();
        uploadImage(file);
        return true;
      },
    },
    onUpdate: ({ editor: currentEditor }) => onChange(currentEditor.getHTML()),
  }, [uploadImage]);
  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  function addLink() {
    const currentHref = editor?.getAttributes('link').href || '';
    const href = window.prompt('Enter a URL', currentHref);
    if (href === null) return;
    if (!href.trim()) {
      editorRef.current?.chain().focus().unsetLink().run();
      return;
    }
    editorRef.current?.chain().focus().extendMarkRange('link').setLink({ href: href.trim() }).run();
  }

  function addImageUrl() {
    const src = window.prompt('Enter an image URL');
    if (src?.trim()) editorRef.current?.chain().focus().setImage({ src: src.trim(), align: 'center' }).run();
  }

  function setImageCaption() {
    const caption = window.prompt('Image caption', editor.getAttributes('image').caption || '');
    if (caption !== null) editor.chain().focus().updateAttributes('image', { caption: caption.trim() }).run();
  }

  if (!editor) return <div className="min-h-96 animate-pulse rounded-lg bg-stone-100" />;

  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
      <BubbleMenu editor={editor} className="flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-900 p-1 text-white shadow-xl">
        <button type="button" aria-label="Bold selection" onClick={() => editor.chain().focus().toggleBold().run()} className="rounded px-2 py-1 text-sm hover:bg-stone-700"><Bold size={15} /></button>
        <button type="button" aria-label="Italic selection" onClick={() => editor.chain().focus().toggleItalic().run()} className="rounded px-2 py-1 text-sm hover:bg-stone-700"><Italic size={15} /></button>
        <button type="button" aria-label="Quote selection" onClick={() => editor.chain().focus().toggleBlockquote().run()} className="rounded px-2 py-1 text-sm hover:bg-stone-700"><Quote size={15} /></button>
      </BubbleMenu>
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-1 border-b border-stone-200 bg-stone-50 p-2">
        <ToolbarButton label="Bold" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}><Bold size={16} /></ToolbarButton>
        <ToolbarButton label="Italic" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic size={16} /></ToolbarButton>
        <ToolbarButton label="Heading" active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 size={17} /></ToolbarButton>
        <ToolbarButton label="Bullet list" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}><List size={16} /></ToolbarButton>
        <ToolbarButton label="Numbered list" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered size={16} /></ToolbarButton>
        <ToolbarButton label="Quote" active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}><Quote size={16} /></ToolbarButton>
        <ToolbarButton label="Code block" active={editor.isActive('codeBlock')} onClick={() => editor.chain().focus().toggleCodeBlock().run()}><Code2 size={16} /></ToolbarButton>
        <span className="mx-1 h-6 w-px bg-stone-200" />
        <ToolbarButton label="Add link" active={editor.isActive('link')} onClick={addLink}><Link2 size={16} /></ToolbarButton>
        <ToolbarButton label="Align image left" onClick={() => editor.chain().focus().updateAttributes('image', { align: 'left' }).run()}><AlignLeft size={16} /></ToolbarButton>
        <ToolbarButton label="Center image" onClick={() => editor.chain().focus().updateAttributes('image', { align: 'center' }).run()}><AlignCenter size={16} /></ToolbarButton>
        <ToolbarButton label="Align image right" onClick={() => editor.chain().focus().updateAttributes('image', { align: 'right' }).run()}><AlignRight size={16} /></ToolbarButton>
        <ToolbarButton label="Full-width image" onClick={() => editor.chain().focus().updateAttributes('image', { align: 'full' }).run()}>Full width</ToolbarButton>
        <ToolbarButton label="Set image caption" onClick={setImageCaption}>Caption</ToolbarButton>
        <ToolbarButton label="Insert image URL" onClick={addImageUrl}><ImagePlus size={16} /></ToolbarButton>
        <ToolbarButton label="Upload image" onClick={() => fileInput.current?.click()} disabled={uploading}>
          <ImagePlus size={16} />{uploading ? 'Uploading…' : 'Upload'}
        </ToolbarButton>
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(event) => {
            uploadImage(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
        <span className="ml-auto flex gap-1">
          <ToolbarButton label="Undo" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}><Undo2 size={16} /></ToolbarButton>
          <ToolbarButton label="Redo" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}><Redo2 size={16} /></ToolbarButton>
        </span>
      </div>
      <div
        onDragOver={(event) => {
          if (Array.from(event.dataTransfer.files).some((file) => file.type.startsWith('image/'))) {
            event.preventDefault();
          }
        }}
        className="max-h-[65vh] overflow-y-auto"
      >
        <EditorContent editor={editor} />
      </div>
      <p className="border-t border-stone-100 px-5 py-2 text-xs text-stone-400">Tip: drag an image into the article to upload and insert it.</p>
    </div>
  );
}

function ToolbarButton({ label, active = false, disabled = false, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-8 items-center justify-center gap-1 rounded-md px-2 text-xs transition ${
        active ? 'bg-amber-100 text-amber-900' : 'text-stone-600 hover:bg-white hover:text-stone-900'
      } disabled:cursor-not-allowed disabled:opacity-40`}
    >
      {children}
    </button>
  );
}
