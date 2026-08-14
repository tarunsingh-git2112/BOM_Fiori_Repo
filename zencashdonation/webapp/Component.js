sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel",
    "zencashdonation/model/models"
], function (UIComponent, JSONModel, models) {
    "use strict";

    return UIComponent.extend("zencashdonation.Component", {

        metadata: {
            manifest: "json"
        },

        init: function () {

            UIComponent.prototype.init.apply(this, arguments);

            // Global Model
            var oGlobalModel = new JSONModel({
                Layout: "OneColumn"
            });

            this.setModel(oGlobalModel, "oGlobalModel");

            this.setModel(models.createDeviceModel(), "device");

            this.getRouter().initialize();
        }
    });
});