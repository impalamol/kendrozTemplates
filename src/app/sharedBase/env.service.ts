import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class EnvService {

  // Default values that can be overridden by env.js
  public apiUrl = '';
  public enableDebug = true;

}
