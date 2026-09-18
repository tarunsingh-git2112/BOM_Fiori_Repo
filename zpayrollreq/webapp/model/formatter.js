sap.ui.define(["sap/ui/core/format/DateFormat"], function (DateFormat) {
	"use strict";
	var formatter = {
        typeFontChange: function (oText) {
            if (oText !== "") {
                this.addStyleClass("ClassFontChange");
            } else {
                return oText;
            }
            return oText;
        },

        trimPernr: function (oPernr) {
            if (oPernr !== "") {
                var trimmedPernr = oPernr.substring(3, 8);
                return trimmedPernr;
            } else {
                return oPernr;
                
            }
        },

        formatDate: function (oDate) {
            if (oDate !== "") {
                var year = oDate.substring(0, 4),
                    month = oDate.substring(4,6),
                    date = oDate.substring(6,8),
                    formatDate = date + "-" + month + "-" + year;
                return formatDate;
            } else {
                return oDate;
            }
        },
        fnDateFormat:function(oValue){
            var formattedDate;
            if(oValue!==""){
                var oFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd-MM-yyyy"
                  });
                  formattedDate = oFormat.format(oValue);
            }
            return formattedDate;
        },

        formatStatus: function (oText) {
            if (oText == "A") {
                return "Approved";
            } else if (oText == "R") {
                return "Rejected";
            } else if (oText == "P") {
                return "Pending";
            } else if (oText == "F") {
                return "Failed";
            } else {
                return oText;
            }
        }

    };
    return formatter;
}, true);