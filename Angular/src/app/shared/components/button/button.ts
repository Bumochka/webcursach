import {Component, Input} from '@angular/core';

@Component({
  imports: [],
  selector: 'main-button',
  styleUrl: './button.css',
  templateUrl: './button.html',
})
export class Button {
  @Input() title: string="";
  @Input() type_button: string="";
  @Input() type_css: boolean = false;
  @Input() action = () => {};
}
