"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addDepositReleaseDelay = exports.isDateRangeAvailable = exports.calculateDaysBetween = void 0;
const date_fns_1 = require("date-fns");
const calculateDaysBetween = (startDate, endDate) => {
    return (0, date_fns_1.differenceInDays)(endDate, startDate) + 1;
};
exports.calculateDaysBetween = calculateDaysBetween;
const isDateRangeAvailable = (startDate, endDate, unavailabilities) => {
    return !unavailabilities.some((unavail) => !((0, date_fns_1.isAfter)(startDate, unavail.endDate) || (0, date_fns_1.isBefore)(endDate, unavail.startDate)));
};
exports.isDateRangeAvailable = isDateRangeAvailable;
const addDepositReleaseDelay = (endDate, days = 2) => {
    return (0, date_fns_1.addDays)(endDate, days);
};
exports.addDepositReleaseDelay = addDepositReleaseDelay;
//# sourceMappingURL=dateUtils.js.map