sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel",
    "zpyincomtax/model/models"
], function (UIComponent, JSONModel, models) {
    "use strict";

    return UIComponent.extend("zpyincomtax.Component", {

        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init: function () {

            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // set the device model
            this.setModel(models.createDeviceModel(), "device");

            // create global model
            var oGlobalModel = new JSONModel({
                Layout: "OneColumn",
                visible: true
            });

            this.setModel(oGlobalModel, "oGlobalModel");

            // enable routing
            this.getRouter().initialize();
        }
    });
});