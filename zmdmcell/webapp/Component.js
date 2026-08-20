sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel",
    "zmdmcell/model/models"
], function (UIComponent, JSONModel, models) {
    "use strict";

    return UIComponent.extend("zmdmcell.Component", {

        metadata: {
            manifest: "json"
        },

        init: function () {

            UIComponent.prototype.init.apply(this, arguments);

            this.setModel(models.createDeviceModel(), "device");

            var oGlobalModel = new JSONModel({
                Layout: "OneColumn",
                visible: true
            });

            this.setModel(oGlobalModel, "oGlobalModel");

            this.getRouter().initialize();
        }
    });
});