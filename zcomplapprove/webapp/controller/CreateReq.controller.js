
sap.ui.define([
    "zcomplapprove/controller/BaseController",
    "sap/m/UploadCollectionParameter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "zcomplapprove/model/formatter",
    "sap/m/MessageBox",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, UploadCollectionParameter, Filter, FilterOperator, formatter, MessageBox) {
        "use strict";
        var Appty, Cmpno, SCmpno, sPernr, saveEvent, that, attHrmSec, FirstAttFlag, rowContextPath, attPernr, oMainModel, AttachModel,ApproverAttachModel, attData, Cmpno, oTimeModel, Mode;

        return BaseController.extend("zcomplapprove.controller.CreateReq", {
            f: formatter,
            onInit: function () {
                that = this;
                this.getOwnerComponent().getRouter().getRoute('CreateReq').attachPatternMatched(this._onObjectMatched, this);

            },

            onBackPress: function () {
                this.getOwnerComponent().getRouter().navTo("Home");
            },

            _onObjectMatched: function (oEvent) {
                FirstAttFlag = false;

                SCmpno = oEvent.getParameter('arguments').Cmpno;

                if (SCmpno !== "" && SCmpno !== undefined) {
                    Cmpno = SCmpno.split("-")[0] + "/" + SCmpno.split("-")[1] + "/" + SCmpno.split("-")[2] + "/" + SCmpno.split("-")[3] + "-" + SCmpno.split("-")[4];

                    this.getView().byId("ComplaintNo").setValue(Cmpno);

                } else {
                    this.getView().byId("ComplaintNo").setValue("");
                    this.getView().byId("col2").setValue("New");
                    Cmpno = "";
                    SCmpno = "";

                }
                Appty = oEvent.getParameter('arguments').Appty.toString();
                if (oEvent.getParameter('arguments').Mode != undefined) {
                    Mode = oEvent.getParameter('arguments').Mode.toString();
                } else {
                    Mode = "";
                }


                sap.ui.core.BusyIndicator.hide();
                oMainModel = new sap.ui.model.json.JSONModel();
                oMainModel.setDefaultBindingMode("TwoWay");
                that.getView().setModel(oMainModel, "oMainModel");

                attData = { results: [] };

                AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                ApproverAttachModel = new sap.ui.model.json.JSONModel();
                ApproverAttachModel.setData([]);
                this.getView().setModel(ApproverAttachModel, "ApproverAttachModel");


                oTimeModel = new sap.ui.model.json.JSONModel();
                oTimeModel.setData([]);
                this.getView().setModel(oTimeModel, "oTimeModel");

                // var oUploadCollection = this.getView().byId("idUpload");
                // oUploadCollection.removeAllItems();

                var dropdownModel = new sap.ui.model.json.JSONModel();
                dropdownModel.setData([]);
                that.getView().setModel(dropdownModel, "dropdownModel");
                // this.oDataFetch(Cmpno);
                this.oDataFetch(SCmpno, Cmpno, Appty, Mode);


            },



        });
    });
