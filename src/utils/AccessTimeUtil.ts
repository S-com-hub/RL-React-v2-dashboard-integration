export class AccessTimeUtil {
    static concat(time1: string, time2: string) : string {
        if(time1 && time2) {
            if(time1 == time2) {
                return time1;
            } else {
                return time1 + "," + time2;
            }
        } else if(!time1) {
            return time2;
        } else if(!time2) {
            return time1
        } else if (!time1) {
            return time2
        } else {
            return "";
        }
    }
    static parse(time: string) : [string, string] {
        if(time) {
            let parts = time.split(',');
            if(parts.length == 2) {
                return [parts[0], parts[1]];
            } else if(parts.length == 1) {
                return [parts[0], parts[0]];
            } else {
                return ["", ""];
            }
        } else {
            return ["",""];
        }
    }
}