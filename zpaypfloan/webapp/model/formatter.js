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
    stringDateFormat: function (oDate) {
      if ((oDate === "0000-00-00") || (oDate === "    -  -  ") || (oDate === undefined) || (oDate === null)) {
        return "";
      } else {
        return oDate.substring(6, 8) + "/" + oDate.substring(4, 6) + "/" + oDate.substring(0, 4);
      }
    },

    status: function (oValue) {
      switch (oValue) {
        case 'P':
          return 'Pending';
        case 'A':
          return 'Approved';
        case 'R':
          return 'Rejected';
      }
    }
  };
  return formatter;
}, true);