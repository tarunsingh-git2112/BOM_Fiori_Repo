sap.ui.define([], function () {
    "use strict";

    return {
        /**
         * Rounds the number unit value to 2 digits
         * @public
         * @param {string} sValue the number string to be rounded
         * @returns {string} sValue with 2 digits rounded
         */

        formAppType: function (ApplType) {
            if (ApplType == "01") {
                return 'New Complaint'
            } else if (ApplType == "02") {
                return 'First Appeal'
            } else if (ApplType == "03") {
                return 'Second Appeal'
            } else if (ApplType == "04") {
                return 'Third Appeal'
            }

        },
        formReqStatus: function (ReqStatusCode) {
            if (ReqStatusCode == "01") {
                return 'Draft Created - By LGL'
            } else if (ReqStatusCode == "02") {
                return 'Req Created - By LGL, Pending AGM'
            } else if (ReqStatusCode == "03") {
                return 'Req Created - Approved AGM, Pending Desk'
            } else if (ReqStatusCode == "04") {
                return 'Req Created - Rejected AGM, Pending LGL'
            } else if (ReqStatusCode == "05") {
                return 'Req Details Submitted - By Desk, Pending LGL'
            } else if (ReqStatusCode == "06") {
                return 'Req Details Submitted - Approved LGL, Pending Letter Gen LGL'
            } else if (ReqStatusCode == "07") {
                return 'Req Details Submitted - Rejected LGL, Pending Desk'
            } else if (ReqStatusCode == "08") {
                return 'Letter Generated - By LGL, Pending AGM'
            } else if (ReqStatusCode == "09") {
                return 'Letter Generated - Rejected AGM, Pending LGL'
            } else if (ReqStatusCode == "10") {
                return 'Letter Generated - Approved AGM, Pending Disposal LGL'
            } else if (ReqStatusCode == "11") {
                return 'Letter Generated - Disposed LGL'
            }
        }

    };
});