// date-fns 1 declares its original package name; expose the same signatures for the npm alias.
declare module 'date-fns-legacy' {
  function addDays (
    date: Date | string | number,
    amount: number
  ): Date
  function differenceInDays (
    dateLeft: Date | string | number,
    dateRight: Date | string | number
  ): number
  function endOfDay (
    date: Date | string | number
  ): Date
  function format (
    date: Date | string | number,
    format?: string,
    options?: {
      locale?: Object
    }
  ): string
  function getDate (
    date: Date | string | number
  ): number
  function getMonth (
    date: Date | string | number
  ): number
  function getYear (
    date: Date | string | number
  ): number
  function isAfter (
    date: Date | string | number,
    dateToCompare: Date | string | number
  ): boolean
  function isBefore (
    date: Date | string | number,
    dateToCompare: Date | string | number
  ): boolean
  function isEqual (
    dateLeft: Date | string | number,
    dateRight: Date | string | number
  ): boolean
  function isSameDay (
    dateLeft: Date | string | number,
    dateRight: Date | string | number
  ): boolean
  function isSameMonth (
    dateLeft: Date | string | number,
    dateRight: Date | string | number
  ): boolean
  function isSameYear (
    dateLeft: Date | string | number,
    dateRight: Date | string | number
  ): boolean
  function isWithinRange (
    date: Date | string | number,
    startDate: Date | string | number,
    endDate: Date | string | number
  ): boolean
  function setDate (
    date: Date | string | number,
    dayOfMonth: number
  ): Date
  function setHours (
    date: Date | string | number,
    hours: number
  ): Date
  function setMinutes (
    date: Date | string | number,
    minutes: number
  ): Date
  function setMonth (
    date: Date | string | number,
    month: number
  ): Date
  function setSeconds (
    date: Date | string | number,
    seconds: number
  ): Date
  function setYear (
    date: Date | string | number,
    year: number
  ): Date
  function startOfDay (
    date: Date | string | number
  ): Date
  function startOfMinute (
    date: Date | string | number
  ): Date
  function subDays (
    date: Date | string | number,
    amount: number
  ): Date
}
