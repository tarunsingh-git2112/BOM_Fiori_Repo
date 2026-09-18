sap.ui.define([
    "zpromoadmin/controller/BaseController",
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
],

    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, Controller, History, JSONModel, MessageToast, MessageBox) {
        "use strict";
        var that, ProbationRevMDL, mssg, switchUserFlag, ReqId, ApplNum, ProbationRevLocalMDL, ExecLunchClaimHistoryModel, Pernr, sOthersPerrn;

        return Controller.extend("zpromoadmin.controller.ProbationReview", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("ProbationReview").attachPatternMatched(this._onObjectMatched, this);
            },
            onNavBack: function () {

                var oHistory = History.getInstance();
                var sPreviousHash = oHistory.getPreviousHash();

                if (sPreviousHash !== undefined) {
                    window.history.go(-1);
                } else {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                    oRouter.navTo("RoutePromotionRequests", true);
                }
            },
            onPressSubmit: function () {
                this.mssgToast = "Probation Review submitted successfully";
                that.ProbationRevLocalMDL.ProbComments = this.comments;

                this.getOwnerComponent().getModel("probation").create("/ProbationSet", that.ProbationRevLocalMDL, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fnError, this)
                });
            },

            _fcreateSuccess: function () {

                MessageBox.success(that.mssgToast, {
                    // title : sTitle,
                    initialFocus: sap.m.MessageBox.Action.OK,
                    onClose: function (sButton) {
                        if (sButton === MessageBox.Action.OK) {

                            that.getView().byId("idApprvr1CommentsHistry").setValue("");
                            that.getView().byId("idApprvr2CommentsHistry").setValue("");
                            that.getView().byId("idApprvrComments").setValue("");
                            that.getView().byId("idApprove").setSelected(false);
                            that.getView().byId("idReject").setSelected(false);
                            that.getView().byId("idReturn").setSelected(false);
                            that.onNavBack();
                        }

                    }
                });
            },
            _fnError: function () {
                alert("error - Review not updated");
            },

            goodProbRate: function () {
                that.ProbationRevLocalMDL.EmployeeRating = "Good";

            },
            poorProbRate: function () {
                that.ProbationRevLocalMDL.EmployeeRating = "Poor";

            },
            averageProbRate: function () {
                that.ProbationRevLocalMDL.EmployeeRating = "Average";

            },
            handleLiveChange: function () {

                this.comments = this.getView().byId("idApprvrComments").getValue();
            },

            _onObjectMatched: function (oEvent) {

                debugger;
                that = this;
                // var ApplNum = oEvent.getParameter("arguments").ApplNum;
                var EmployeeId = oEvent.getParameter("arguments").EmployeeId;
                ProbationRevMDL = new JSONModel([]);
                this.getView().setModel(ProbationRevMDL, "ProbationRevMDL");
                ProbationRevMDL.setSizeLimit("10000");

                ProbationRevLocalMDL = new JSONModel();
                this.getView().setModel(ProbationRevLocalMDL, "ProbationRevLocalMDL");
                ProbationRevLocalMDL.setSizeLimit("10000");

                this.getView().getModel("probation").read("/ProbationSet(EmployeeId='" + EmployeeId + "',Reviewer='S')", {

                    success: (that._fGetReqDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetReqDataSuccess: function (oData) {
                debugger;
                that.ProbationRevLocalMDL = oData;
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("ProbationRevLocalMDL").setData(that.ProbationRevLocalMDL);

            },

            _fBackEndInvocationError: function (response) {

                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;

                } else {
                    sMsg = response.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            }

        });
    });
