declare module "@toast-ui/editor" {
  export type EditorOptions = {
    el: HTMLElement;
    initialValue?: string;
    initialEditType?: "markdown" | "wysiwyg";
    previewStyle?: "tab" | "vertical";
    height?: string;
    usageStatistics?: boolean;
    hideModeSwitch?: boolean;
    toolbarItems?: string[][];
    events?: {
      change?: () => void;
    };
  };

  export default class ToastEditor {
    constructor(options: EditorOptions);
    getMarkdown(): string;
    setMarkdown(markdown: string, cursorToEnd?: boolean): void;
    destroy(): void;
  }
}
