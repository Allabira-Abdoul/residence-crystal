import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { Language } from '../../core/i18n/translations';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet],
  templateUrl: './auth-layout.component.html',
  styleUrl: './auth-layout.component.scss',
})
export class AuthLayoutComponent {
  protected readonly i18n = inject(I18nService);

  protected setLanguage(lang: Language): void {
    this.i18n.setLanguage(lang);
  }
}
