import {academy} from '../../src/lib/server/academy.js';
export const onRequest=({request,env})=>academy(request,env.ACADEMY);
