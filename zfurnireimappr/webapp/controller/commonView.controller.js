sap.ui.define(
    [
        "sap/ui/core/mvc/Controller",
        "sap/ui/model/json/JSONModel",
        "sap/m/MessageBox",
        "sap/ui/core/routing/History"
    ],
    function (Controller, JSONModel, MessageBox, History) {
        "use strict";

        var that,
            ReqText,
            oDataModel,
            sReqid,
            sPernr,
            GetCall = false;

        return Controller.extend("zfurnireimappr.controller.commonView", {
            onInit() {
                that = this;
                this.getOwnerComponent().getRouter().getRoute("commonView").attachPatternMatched(this.onObjectMatched, this);
            },
            onObjectMatched: function (oEvent) {


                ReqText = oEvent.getParameter('arguments').RequestText;
                sReqid = oEvent.getParameter('arguments').Reqid;
                sPernr = oEvent.getParameter('arguments').Pernr;
                GetCall = oEvent.getParameter('arguments').GetCall;

                if (ReqText.includes('VRS')) {
                    this.getView().getModel("oGlobalModel").setProperty("/VRS", true);
                } else {
                    this.getView().getModel("oGlobalModel").setProperty("/VRS", false);
                }

                if (GetCall) {
                    this._fnComFieldData();
                }

            },

            _fnComFieldData: function () {

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.read("/ReqheaderSet(Reqid='" + sReqid + "',Pernr='" + sPernr + "',ReqType='" + ReqText + "')", {
                    urlParameters: {
                        "$expand": "Item,Attachment"
                    },
                    success: (that._fGetComFieldSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetComFieldSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oLocalMDL").setDefaultBindingMode("TwoWay");
                that.getView().getModel("oLocalMDL").setData(oData);
            },

            //Error call fn
            _fBackEndInvocationError: function (oData, response) {

                sap.ui.core.BusyIndicator.hide();
                var sMsg;

                try {
                    if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    } else {
                        sMsg = oData.responseText;
                    }
                } catch (error) {
                    sMsg = oData.responseText;

                }
                sap.m.MessageBox.error(sMsg);
            },

            onPressNext: function (oEvent) {
                var obj = oEvent.getSource().oPropagatedProperties.oModels.oLocalMDL.oData.Reqid;
                // this.getView().getModel("oGlobalModel").setProperty("/Reqid", obj.Reqid);
                var CaseId = obj;
                if (!CaseId) {
                    CaseId = "";
                } else {
                    CaseId = that.convertSlashToDash(CaseId);
                }
                this.getOwnerComponent().getRouter().navTo("requestView", {
                    RequestText: ReqText,
                    Reqid: CaseId,
                    Pernr: sPernr,
                });
            },

            convertSlashToDash: function (Slash) {
                return Slash.split("/").join("-");
            },

            onPressBack: function () {


                var oBackHistory = History.getInstance().getPreviousHash();

                if (oBackHistory !== undefined) {
                    window.history.go(-1);
                } else {
                    this.getOwnerComponent().getRouter().navTo("overView");
                }
            }
        });
    }
);
