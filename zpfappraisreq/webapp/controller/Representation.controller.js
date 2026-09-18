sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader",

],

    function (Controller, JSONModel, MessageBox, MessageToast, UploadCollectionParameter, Uploader) {
        "use strict";

        var that, iPernr, AppraisalYearMDL, oServiceModel, AttachModel, RepersentMDL, sRequestId;
        ;
        return Controller.extend("zpfappraisreq.controller.Representation", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('Representation').attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function () {
                that = this;

                that.getView().byId("idExitFull").setVisible(false);

                AppraisalYearMDL = new JSONModel([]);
                that.getView().setModel(AppraisalYearMDL, "AppraisalYearMDL");

                RepersentMDL = new JSONModel([]);
                that.getView().setModel(RepersentMDL, "RepersentMDL");

                var obj = {
                    "Attachments": []
                };

                AttachModel = new JSONModel(obj);
                this.getView().setModel(AttachModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel();

                // var oBackEndModel = this.getOwnerComponent().getModel();
                // // sap.ui.core.BusyIndicator.show();

                // oBackEndModel.read("/RepresentSet()", {
                //     success: (this._fGetRepresentSuccess),
                //     error: (this._fBackEndInvocationError)
                // });
            },

            _fGetRepresentSuccess: function () {
                // sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("RepersentMDL").setData(oData);
                sRequestId = oData.RequestId;
            },
            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                that.getView().byId("idFull").setVisible(false);
                that.getView().byId("idExitFull").setVisible(true);
            },
            //close button will appear on mobile device - for master-detail navigation
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },
            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                that.getView().byId("idFull").setVisible(true);
                that.getView().byId("idExitFull").setVisible(false);
            },

            onChangeSection: function (oEvent) {
                var oTitle = oEvent.getParameters().section._sInternalTitle;

                if (oTitle == "Create Representation" || oTitle == "CREATE REPRESENTATION") {
                    this.getView().byId("idSubmit").setVisible(true);
                    this.getView().byId("idCancel").setVisible(true);
                }
                if (oTitle == "Representation History" || oTitle == "REPRESENTATION HISTORY") {
                    this.getView().byId("idSubmit").setVisible(false);
                    this.getView().byId("idCancel").setVisible(false);
                }
            },

            onPressSubmit: function () {
            },

            onPressCancel: function () {
                this.getView().byId("idComments").setValue("");

                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachments = [];
            },

            // Download the Form
            onPressdownload: function () {
                // window.open("/sap/opu/odata/sap/ZAP_GW_APPRAISAL_SRV/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + encodeURIComponent(sRequestId) + "',AttachmentId='FORM-REQ')/$value");
                var sServiceURL = that.getView().getModel().sServiceUrl;
                var url = sServiceURL + "/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + encodeURIComponent(sRequestId) + "',AttachmentId='FORM-REQ')/$value";
                window.open(url, '_parent');
            }
        });
    });
