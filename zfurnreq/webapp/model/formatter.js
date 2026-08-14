sap.ui.define(["sap/ui/core/format/DateFormat"], function (DateFormat) {
	"use strict";
	var formatter = {

        fnReqType: function (oValue) {
            if (oValue === 'BR') {
                return 'BILL REIMBURSEMENT';
            } else if (oValue === 'QU') {
                return 'QUOTATION';
            } else if (oValue === 'HD') {
                return 'HISTORICAL DATA';
            } else if (oValue === 'DR') {
                return 'DECLARE RESTORATION';
            } else if (oValue === 'VRS') {
                return 'SETTLEMENT DURING EXIT';
            } else {
                return "";
            }
        }

    };
    return formatter;
}, true);