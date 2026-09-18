sap.ui.define(["sap/ui/core/format/DateFormat"], function (DateFormat) {
  "use strict";
  var formatter = {

    dateFormat: function (oDate) {
      var formattedDate;
      if ((oDate === "0000-00-00") || (oDate === "    -  -  ") || (oDate === undefined)) {
        formattedDate = "";
      } else {
        var oFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
          pattern: "dd/MM/yyyy"
        });
        formattedDate = oFormat.format(oDate);
      }
      return formattedDate;
    },
    fnStatus: function (oValue) {
      if (oValue === "A") {
        return "Approved";
      } else if (oValue === "R") {
        return "Rejected";
      } else if (oValue === "P") {
        return "Pending";
      } else if (oValue === "C") {
        return "Cancelled";
      } else {
        return "";
      }
    },
  };
  return formatter;
}, true);