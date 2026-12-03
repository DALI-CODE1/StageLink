import { Component } from '@angular/core';
import { TranslatePipe } from '../../core/translate.pipe';

@Component({
  imports: [TranslatePipe],
  selector: 'app-footer',
  styleUrl: './footer.css',
  templateUrl: './footer.html',
})
export class Footer {
}