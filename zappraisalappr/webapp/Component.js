sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel",
    "zappraisalappr/model/models"
], function(UIComponent, JSONModel, models) {

    "use strict";

    return UIComponent.extend("zappraisalappr.Component", {

        metadata: {
            manifest: "json"
        },

        init: function() {

            UIComponent.prototype.init.apply(this, arguments);

            var oGlobalModel = new JSONModel({
                Layout: "OneColumn",
                visible: true
            });

            this.setModel(oGlobalModel, "oGlobalModel");

            this.setModel(models.createDeviceModel(), "device");

            this.getRouter().initialize();
        }
    });
});