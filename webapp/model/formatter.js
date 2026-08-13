sap.ui.define([], function () {
    "use strict";

    return {
        /**
         * Rounds the number unit value to 2 digits
         * @public
         * @param {string} sValue the number string to be rounded
         * @returns {string} sValue with 2 digits rounded
         */
        msToTime: function (duration) {
            //var duration=dur.ms;fmtEditSbmt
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
        fmtEditSbmt: function (status) {
            if (status === "OPEN") {
                return 'Cancel'
            } else {
                return ''
            }

        },
        fmtEditSbmtVisible: function (status) {
            // var ocheck = status.indexOf('LOCKED') >= 0;
            // var ocheck1 = status.indexOf('APPROVED') >= 0;
            // var ocheck2 = status.indexOf('OPEN') >= 0;
            // if (ocheck == true) {
            //     return false;
            // } else {
            //     if (ocheck1 == true || ocheck2 == true) {
            //         return true;
            //     }
            // }

            // var tempId;
            // for (var i = 0; i < status.length; i++) {
            //     if (status[i].ReqStatus == 'LOCKED') {
            //         tempId = status[i].Reqid;
            //         for (var j = 0; j < status.length; j++) {
            //             if (status[i].Reqid == tempId) {
            //                 return false;
            //             }
            //         }
            //     } else if ((status[i].ReqStatus == 'APPROVED' || status[i].ReqStatus == 'OPEN')) {
            //         if (status[i].Reqid !== tempId) {
            //             return true;
            //         }
            //     }
            // }
            var lockArray = [];
            for (var i = 0; i < status.length; i++) {
                if (status[i].ReqStatus == 'LOCKED') {
                    lockArray.push(status[i]);
                }
            }

            for (var j = 0; j < lockArray.length; j++) {
                for (var k = 0; k < status.length; k++) {
                    if (lockArray[j].Reqid == status[k].Reqid) {
                        return false;
                    }
                }
            }



            // if (status == "APPROVED") {
            //     return true;
            // } else if (status == "OPEN") {
            //     return true;
            // } else {
            //     return false;
            // }
        },
        fmtstatdat: function (date) {
            if (date == '0000-00-00') {
                return '';
            } else if (date == null) {
                return '';
            } else if (date != '') {
                // var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                //     pattern: "dd-MM-yyyy",
                // });
                // return oFormatDate.format(date);

                var date = new Date(date);
                if (!isNaN(date.getTime())) {
                    // Months use 0 index.
                    return date.getDate() + '-' + date.getMonth() + 1 + '-' + date.getFullYear();
                }
            } else if (date == '') {
                return date;
            }
        },
        formatstatusdt: function (Level, first, second, third) {

            if (first == '0000-00-00') {
                return '';
            } else if (first == null) {
                return '';
            } else if (first != '') {
                var datenew = new Date(first);
                if (!isNaN(datenew.getTime())) {
                    return datenew.getMonth() + 1 + '-' + datenew.getDate() + '-' + datenew.getFullYear();
                }
            } else if (first == '') {
                return first;
            }

            if (second == '0000-00-00') {
                return '';
            } else if (second == null) {
                return '';
            } else if (second != '') {
                var datenew1 = new Date(second);
                if (!isNaN(datenew1.getTime())) {
                    return datenew1.getMonth() + 1 + '-' + datenew1.getDate() + '-' + datenew1.getFullYear();
                }
            } else if (second == '') {
                return second;
            }

            if (third == '0000-00-00') {
                return '';
            } else if (third == null) {
                return '';
            } else if (third != '') {
                var datenew2 = new Date(third);
                if (!isNaN(datenew2.getTime())) {
                    return datenew2.getMonth() + 1 + '-' + datenew2.getDate() + '-' + datenew2.getFullYear();
                }
            } else if (third == '') {
                return third;
            }

            if (Level == "1") {
                return first;
            } else if (Level == "2") {
                return second;
            } else if (Level == "3") {
                return third;
            } else if (Level == "") {
                return third;
            }

        },
        formatdate: function (date) {
            var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                pattern: "dd-MM-yyyy",
            });
            return oFormatDate.format(date);

        }

    };
});