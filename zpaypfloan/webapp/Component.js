sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel",
    "zpaypfloan/model/models"
], function (UIComponent, JSONModel, models) {
    "use strict";

    return UIComponent.extend("zpaypfloan.Component", {

        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init: function () {

            UIComponent.prototype.init.apply(this, arguments);

            this.setModel(models.createDeviceModel(), "device");

            var oGlobalModel = new JSONModel({
                Layout: "OneColumn"
            });

            this.setModel(oGlobalModel, "oGlobalModel");

            this.getRouter().initialize();
        }
    });
});