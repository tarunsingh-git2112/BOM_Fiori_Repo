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

    numberFormatter: function(val, locale) {
		
			var oLocale = new sap.ui.core.Locale(locale);
			var oFormatOptions = {
				minFractionDigits: 2,
				maxFractionDigits: 2
			};


			var oFloatFormat = NumberFormat.getInstance(oFormatOptions, oLocale);
			
			return oFloatFormat.format(val);
		}
  };
  return formatter;
}, true);