sap.ui.define([
    "zrtiapprovalnew/controller/BaseController",
    "sap/m/UploadCollectionParameter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */

    function (BaseController, UploadCollectionParameter, Filter, FilterOperator, MessageBox) {
        "use strict";
        var that, oMainModel, attData, Rtino, sRtino, oTimeModel, AttachModel;
        return BaseController.extend("zrtiapprovalnew.controller.SecondAppeal", {
            onInit: function () {

                this.getOwnerComponent().getRouter().getRoute('SecondAppeal').attachPatternMatched(this._onObjectMatched, this);

            },


            _onObjectMatched: function (oEvent) {
                that = this;
                sRtino = oEvent.getParameter('arguments').Rtino;
                if (sRtino !== "" && sRtino !== undefined) {
                    Rtino = sRtino.split("-")[0] + "/" + sRtino.split("-")[1] + "/" + sRtino.split("-")[2] + "/" + sRtino.split("-")[3] + "-" + sRtino.split("-")[4];

                    this.getView().byId("rtiNo").setValue(Rtino);

                }

                else {
                    this.getView().byId("rtiNo").setValue("");
                    this.getView().byId("col2").setValue("New");
                    sRtino = "";
                    Rtino = "";
                }

                sap.ui.core.BusyIndicator.hide();
                attData = { results: [] };

                oTimeModel = new sap.ui.model.json.JSONModel();
                oTimeModel.setData([]);
                this.getView().setModel(oTimeModel, "oTimeModel");

                var oUploadCollection = this.getView().byId("idUploadCollection");
                oUploadCollection.removeAllItems();


                this.oDataFetch(sRtino, "03", Rtino);

            },





        });
    });
