'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import { 
  Bold, 
  Italic, 
  Strikethrough, 
  Undo, 
  Redo,
  Image as ImageIcon,
  Upload,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
import { useState, useCallback, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { useImageCompression } from '@/hooks/useImageCompression';
import { useImageValidation } from '@/hooks/useImageValidation';
import { ImageCompressionOptions } from '@/lib/image-utils';

interface RichTextEditorProps {
  content?: string;
  onChange?: (content: string) => void;
  placeholder?: string;
  className?: string;
  maxHeight?: string;
  allowImageUpload?: boolean;
  imageCompressionOptions?: ImageCompressionOptions;
}

export function RichTextEditor({ 
  content = '', 
  onChange, 
  placeholder = '내용을 입력해주세요...',
  className,
  maxHeight = '400px',
  allowImageUpload = true,
  imageCompressionOptions = {}
}: RichTextEditorProps) {
  const [imageUrl, setImageUrl] = useState('');
  const [isImagePopoverOpen, setIsImagePopoverOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { compressImage } = useImageCompression();
  const { validateFile } = useImageValidation();

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Image.configure({
        allowBase64: true,
        inline: true,
        HTMLAttributes: {
          class: 'max-w-full rounded-lg mx-auto',
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
      TextStyle,
      Color,
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: cn(
          'prose prose-sm max-w-none',
          'focus:outline-none',
          'min-h-[150px] p-4',
          'text-foreground',
          '[&>*]:!text-foreground'
        ),
      },
      handlePaste: (_, event) => {
        handleImagePaste(event);
        return false;
      },
      handleDrop: (_, event) => {
        handleDrop(event);
        return false;
      },
    },
  });

  // Sync editor content when content prop changes
  useEffect(() => {
    if (editor && content && content !== editor.getHTML()) {
      // Small delay to ensure editor is fully initialized
      setTimeout(() => {
        if (editor && !editor.isDestroyed) {
          editor.commands.setContent(content);
        }
      }, 0);
    }
  }, [editor, content]);

  const addImage = useCallback(() => {
    if (imageUrl && editor) {
      editor.chain().focus().setImage({ src: imageUrl }).run();
      setImageUrl('');
      setIsImagePopoverOpen(false);
    }
  }, [editor, imageUrl]);

  const handleFileUpload = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0 || !editor || !allowImageUpload) return;

    const file = files[0];
    const validation = validateFile(file);
    
    if (!validation.isValid) {
      alert(validation.error || '유효하지 않은 파일입니다.');
      return;
    }

    setIsUploading(true);
    
    try {
      const result = await compressImage(file, imageCompressionOptions);
      if (result) {
        editor.chain().focus().setImage({ src: result.base64 }).run();
      }
    } catch (error) {
      console.error('이미지 업로드 오류:', error);
      alert('이미지 업로드 중 오류가 발생했습니다.');
    } finally {
      setIsUploading(false);
    }
  }, [editor, allowImageUpload, validateFile, compressImage, imageCompressionOptions]);

  const handleImagePaste = useCallback(async (event: ClipboardEvent) => {
    if (!editor || !allowImageUpload) return;

    const items = Array.from(event.clipboardData?.items || []);
    const imageItem = items.find(item => item.type.startsWith('image/'));

    if (!imageItem) return;

    event.preventDefault();
    const file = imageItem.getAsFile();
    if (!file) return;

    const validation = validateFile(file);
    if (!validation.isValid) {
      alert(validation.error || '붙여넣기한 이미지가 유효하지 않습니다.');
      return;
    }

    setIsUploading(true);

    try {
      const result = await compressImage(file, imageCompressionOptions);
      if (result) {
        editor.chain().focus().setImage({ src: result.base64 }).run();
      }
    } catch (error) {
      console.error('이미지 붙여넣기 오류:', error);
      alert('이미지 붙여넣기 중 오류가 발생했습니다.');
    } finally {
      setIsUploading(false);
    }
  }, [editor, allowImageUpload, validateFile, compressImage, imageCompressionOptions]);

  const handleDrop = useCallback(async (event: DragEvent) => {
    if (!editor || !allowImageUpload) return;

    event.preventDefault();
    const files = event.dataTransfer?.files;
    if (!files || files.length === 0) return;

    await handleFileUpload(files);
  }, [editor, allowImageUpload, handleFileUpload]);


  if (!editor) {
    return null;
  }

  return (
    <div className={cn('border border-peach-200 rounded-lg focus-within:border-peach-400 transition-colors', className)}>
      {/* Toolbar */}
      <div className="border-b border-peach-100 p-2 flex flex-wrap items-center gap-1 overflow-x-auto">
        {/* Text Formatting */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={cn(
            'p-2 h-8 w-8',
            editor.isActive('bold') && 'bg-peach-100 text-peach-700'
          )}
        >
          <Bold className="w-4 h-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={cn(
            'p-2 h-8 w-8',
            editor.isActive('italic') && 'bg-peach-100 text-peach-700'
          )}
        >
          <Italic className="w-4 h-4" />
        </Button>
        
        <Button
          variant="ghost" 
          size="sm"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={cn(
            'p-2 h-8 w-8',
            editor.isActive('strike') && 'bg-peach-100 text-peach-700'
          )}
        >
          <Strikethrough className="w-4 h-4" />
        </Button>

        <div className="w-px h-6 bg-peach-200 mx-1" />

        {/* Media */}
        <Popover open={isImagePopoverOpen} onOpenChange={setIsImagePopoverOpen}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" className="p-2 h-8 w-8" disabled={isUploading}>
              <ImageIcon className="w-4 h-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80">
            <div className="space-y-3">
              <Label htmlFor="image-url">이미지 URL</Label>
              <Input
                id="image-url"
                placeholder="https://example.com/image.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addImage()}
              />
              
              {allowImageUpload && (
                <>
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-white px-2 text-muted-foreground">또는</span>
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="image-file">이미지 파일 업로드</Label>
                    <input
                      ref={fileInputRef}
                      id="image-file"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handleFileUpload(e.target.files)}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full mt-2"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          업로드 중...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 mr-2" />
                          파일 선택
                        </>
                      )}
                    </Button>
                  </div>
                </>
              )}
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" size="sm" onClick={() => setIsImagePopoverOpen(false)}>
                  취소
                </Button>
                <Button size="sm" onClick={addImage} disabled={!imageUrl}>
                  URL 추가
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>


        <div className="w-px h-6 bg-peach-200 mx-1" />

        {/* Undo/Redo */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          className="p-2 h-8 w-8"
        >
          <Undo className="w-4 h-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          className="p-2 h-8 w-8"
        >
          <Redo className="w-4 h-4" />
        </Button>
      </div>

      {/* Editor */}
      <div 
        className="overflow-y-auto"
        style={{ maxHeight }}
      >
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}