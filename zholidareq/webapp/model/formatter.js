sap.ui.define([], function () {
    "use strict";
    var formatter = {

        statusColorChange: function (start,end) {
            if (start) {
                this.addStyleClass("ClassColorStart");
            } else if (end) {
                this.addStyleClass("ClassColorEnd");
            } else {
				this.addStyleClass("ClassColorStart");
			}
			return start;
        },
    };
    return formatter;
}, true);