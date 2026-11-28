import { Injectable } from '@angular/core';
import { BaseService } from "../../sharedBase/baseService";
import { EventData } from "../model/eventData";
@Injectable({
	providedIn: 'root'
})

export class EventDataService extends BaseService<EventData>{
		constructor() {
		super('EventData');
	}
};

