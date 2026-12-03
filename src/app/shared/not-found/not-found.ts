import { Component } from '@angular/core';
import { TranslatePipe } from '../../core/translate.pipe';

@Component({
  imports: [TranslatePipe],
  selector: 'app-not-found',
  styleUrl: './not-found.css',
  templateUrl: './not-found.html',
})
export class NotFound {
}
