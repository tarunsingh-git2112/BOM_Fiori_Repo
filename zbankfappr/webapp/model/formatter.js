sap.ui.define([], function () {
    "use strict";
    var formatter = {
    // return {
        /**
         * Rounds the number unit value to 2 digits
         * @public
         * @param {string} sValue the number string to be rounded
         * @returns {string} sValue with 2 digits rounded
         */
        msToTime: function (duration) {
            //var duration=dur.ms;
            var milliseconds = Math.floor((duration % 1000) / 100),
                seconds = Math.floor((duration / 1000) % 60),
                minutes = Math.floor((duration / (1000 * 60)) % 60),
                hours = Math.floor((duration / (1000 * 60 * 60)) % 24);

            hours = (hours < 10) ? "0" + hours : hours;
            minutes = (minutes < 10) ? "0" + minutes : minutes;
            seconds = (seconds < 10) ? "0" + seconds : seconds;

            return hours + ":" + minutes + ":" + seconds;
        },
        formatdate: function (date) {
            var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                pattern: "dd-MM-yyyy",
            });
            return oFormatDate.format(date);

        },

        fnDeclaration: function (declare) {
            if (declare === "Y") {
                return true
            } 
            else return false;
        }

    };
    return formatter;
},true);