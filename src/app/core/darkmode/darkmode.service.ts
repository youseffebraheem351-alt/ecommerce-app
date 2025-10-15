import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DarkmodeService {
  private isDarkMode = false;
  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    // التحقق مما إذا كنا في المتصفح قبل استخدام localStorage أو document
    if (isPlatformBrowser(this.platformId)) {
      this.isDarkMode = localStorage.getItem('theme') === 'dark';
      this.applyTheme();
    }
  }

  toggleTheme(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.isDarkMode = !this.isDarkMode;
      localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
      this.applyTheme();
    }
  }

  private applyTheme(): void {
    if (isPlatformBrowser(this.platformId)) {
      const htmlElement = document.documentElement;
      this.isDarkMode ? htmlElement.classList.add('dark') : htmlElement.classList.remove('dark');
      
      // ضبط الخلفية أيضًا لتحسين المظهر
      htmlElement.style.backgroundColor = this.isDarkMode ? '#1a202c' : '#ffffff';
    }
  }
  

  isDark(): boolean {
    return this.isDarkMode;
  }
}

