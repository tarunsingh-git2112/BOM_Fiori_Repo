sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel",
    "zpromotionrequ/model/models"
], (UIComponent, JSONModel,models) => {
    "use strict";

    return UIComponent.extend("zpromotionrequ.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        // init() {
        //     // call the base component's init function
        //     UIComponent.prototype.init.apply(this, arguments);

        //     // set the device model
        //     this.setModel(models.createDeviceModel(), "device");

        //     // enable routing
        //     this.getRouter().initialize();
        // }
          init: function () {

            UIComponent.prototype.init.apply(this, arguments);

            this.setModel(models.createDeviceModel(), "device");

            var oGlobalModel = new JSONModel({
                Layout: "TwoColumnsMidExpanded",
                visible: true
            });

            this.setModel(oGlobalModel, "oGlobalModel");

            this.getRouter().initialize();
        }
    });
});