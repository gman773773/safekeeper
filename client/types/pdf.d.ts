declare module "jspdf" {
  interface jsPDF {
    internal: {
      pageSize: {
        getWidth(): number;
        getHeight(): number;
      };
    };
    setFontSize(size: number): void;
    setFont(fontName: string, fontStyle: string): void;
    splitTextToSize(text: string, maxWidth: number): string[];
    text(text: string | string[], x: number, y: number): void;
    addPage(): void;
    getNumberOfPages(): number;
    save(filename: string): void;
  }

  class jsPDF {
    constructor(orientation?: string, unit?: string, format?: string);
  }

  export = jsPDF;
}

declare module "html2canvas" {
  function html2canvas(
    element: HTMLElement,
    options?: any,
  ): Promise<HTMLCanvasElement>;
  export = html2canvas;
}
