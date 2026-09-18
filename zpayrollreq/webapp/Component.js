sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel",
    "zpayrollreq/model/models"
], function(UIComponent, JSONModel, models) {
    "use strict";

    return UIComponent.extend("zpayrollreq.Component", {

        metadata: {
            manifest: "json"
        },

        init: function () {

            UIComponent.prototype.init.apply(this, arguments);

            var oGlobalModel = new JSONModel({
                Layout: "OneColumn",
                visible: false
            });

            this.setModel(oGlobalModel, "oGlobalModel");

            this.setModel(models.createDeviceModel(), "device");

            this.getRouter().initialize();
        }
    });
});