import { format, formatISO, fromUnixTime } from "date-fns";
import { enGB } from "date-fns/locale";
import dayjs from "dayjs";
const fns = require('date-fns')

export const shortDate = (date: any) => {
  var result = format(new Date(date), "MM/dd/yyyy");
  return result;
};

export const databaseFormat = (date: any) => {
  return format(new Date(date), "yyyy-MM-dd");
}


export const dayJStoShortDateAnt = (dateMillisecond: any) => {
  let formattedDate = dayjs(dateMillisecond)
  let stringDate = JSON.stringify(formattedDate);
  const parsedDate = JSON.parse(stringDate);
  return (parsedDate);
};
export const dayJSUnixtoShortDateAnt = (dateMillisecond: any) => {
  let formattedDate = dayjs.unix(dateMillisecond)

  return (formattedDate);
};
export const shortDateToDayJSAnt = (ISODate: any) => {
  let formattedDate = dayjs(ISODate)
  return (formattedDate);
};
export const removeTimeInDate = (dateMillisecond) => {
  return dateMillisecond ? dayjs(+dateMillisecond).startOf('day').toDate().toDateString() : null;
};



export const getMonths = () => {
  let i: number;
  const months = [];
  for (i = 0; i < 12; i++) {
    months.push(enGB.localize.month(i, { width: "abbreviated" }));
  }
  return months;
};

//"2018-09-14T23:59:59.999-0300"
export const ISOShortDate = (date: string) => {
  var result = formatISO(new Date(date));
  return result;
};

export const TimestampToDate = (timestamp: number) => {
  var result = fromUnixTime(timestamp);
  return result;
};
export const timestampToYYMMDD = (timestamp: number) => {
  const date = new Date(timestamp * 1000)
    .toISOString()
    .split("T")[0];
  return date;
};

export const toHoursAndMinutes = (totalMinutes: number) => {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  let hrsStr = hours > 1 ? "hours" : "hour";
  let minStr = minutes > 1 ? "minutes" : "minute";

  return `${hours} ${hrsStr} ${minutes > 0 ? ` and ${minutes} ${minStr}` : ""}`;
};

export const toTimestamp = (strDate: any) => {
  let datum = Date.parse(strDate);
  return datum / 1000;
};
export const getTodaysDate = () => {
  let date = (fns.format(new Date(), "yyyy-MM-dd'T'HH:mm:ss.SSS"))
  return date;
};
export const niceDate = (dateString: any) => {
  const date = new Date(dateString);
  const day = date.toLocaleString('en', { weekday: 'short' });
  const month = date.toLocaleString('en', { month: 'short' });
  const year = date.getFullYear();
  const formattedDate = `${day}, ${month} ${date.getDate()}, ${year} `;
  return formattedDate;

}

export const niceDateSimple = (dateString: string) => {
  const dateParts = dateString.split('-');
  //assuming 0 = year, 1 = month, 2 = day
  const year = dateParts[0];
  const day = dateParts[2];
  const monthName = getMonthName(parseInt(dateParts[1]));
  return `${monthName} ${day}, ${year}`;
}
export const convertTo12HourFormat = (timeString) => {
  const [hours, minutes, seconds] = timeString.split(':');
  let hour = parseInt(hours);
  const period = hour >= 12 ? 'PM' : 'AM';

  hour = hour % 12 || 12;

  return `${hour}:${minutes} ${period}`;
};

export const dataFormate = (data: number|string) => {
    let date: Date;
  if (typeof data === "number") {
    date = new Date(data * 1000);
  } else if (typeof data === "string") {
    date = new Date(data);
  } else {
    throw new Error("Invalid date format");
  }
  const readableDate = date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
  const readableTime = date.toLocaleTimeString('en-US', {
    hour: 'numeric', minute: 'numeric', hour12: true
  });
  return readableDate + ' @ ' + readableTime;
}

export const getMonthName = (monthNumber: number) => {
  if (monthNumber < 1 || monthNumber > 12) {
    throw new Error('Invalid month number. It should be between 1 and 12.');
  }

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return months[monthNumber - 1];
}

export const shouldHideButton = (accessDate) => {
  const now = new Date();
  const accessDateTime = new Date(accessDate);
  const tomorrow = new Date();
  tomorrow.setDate(now.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  const isTomorrow = accessDateTime.toDateString() === tomorrow.toDateString();
  const isAfter4PM = now.getHours() >= 16;

  return isTomorrow && isAfter4PM;
};

export const formattedDate = (date: number | string) => {
  const unixInSeconds = typeof date === 'string' ? parseInt(date) : date;
  const jsDate = new Date(unixInSeconds * 1000); 
  return format(jsDate, "MM/dd/yyyy");
};
export const formatMinutes = (totalMinutes :number) => {
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs === 0) {
    return `${mins} min`;
  }
  if (mins === 0) {
    return `${hrs} hr`;
  }
  return `${hrs} hr ${mins} min`;
}


