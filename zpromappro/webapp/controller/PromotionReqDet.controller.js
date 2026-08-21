sap.ui.define([
    "zpromappro/controller/BaseController",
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
        var that = this, AwardstaffInd, PromotionReqMDL, mssg, switchUserFlag, ReqId, ApplNum, PromotionReqLocalMDL, ExecLunchClaimHistoryModel, Pernr, sOthersPerrn;

        return Controller.extend("zpromappro.controller.PromotionReqDet", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idFooterToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContent();

                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: "Submit",
                                    type: "Accept",
                                    id: "idBtnSubmit",
                                    visible: true,
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute("PromotionReqDet").attachPatternMatched(this._onObjectMatched, this);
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

            _onObjectMatched: function (oEvent) {

                that = this;
                var ApplNum = oEvent.getParameter("arguments").ApplNum;
                var Pernr = oEvent.getParameter("arguments").Pernr;

                var apprStatus = oEvent.getParameter("arguments").Status;

                //submit logic
                if (apprStatus == "01") {
                    that.getView().byId("idBtnSubmit").setEnabled(true);
                } else {
                    that.getView().byId("idBtnSubmit").setEnabled(false);
                }

                PromotionReqMDL = new JSONModel([]);
                this.getView().setModel(PromotionReqMDL, "PromotionReqMDL");
                PromotionReqMDL.setSizeLimit("10000");

                PromotionReqLocalMDL = new JSONModel();
                this.getView().setModel(PromotionReqLocalMDL, "PromotionReqLocalMDL");
                PromotionReqLocalMDL.setSizeLimit("10000");

                this.getOwnerComponent().getModel().read("/ApplApproverSet(ApplicationNum='" + ApplNum + "',Pernr='" + Pernr + "')", {
                    urlParameters: {
                        "$expand": "ApproverToPersonal,ApproverToPosting,ApproverToQualification,ApproverToRural,ApproverToSabbatical,ApproverToDisciplinary,ApproverToDisability"
                    },
                    success: (that._fGetReqDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, Pernr));
                this.getOwnerComponent().getModel().read("/PromotionProcessSet", {

                    filters: aFilters,
                    success: (that._fGetPromProcessDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            // _fGetPromProcessDataSuccess: function (oData) {
            //     that.getView().byId("idPromotionDet").setTitle("Promotion Process : " + (new Date(oData.results[0].PromStartDate).getFullYear() + 1) +
            //         "-" + (new Date(oData.results[0].PromEndDate).getFullYear() + 1) + ", " + oData.results[0].ScaleFrom + " to " + oData.results[0].ScaleTo);

            //     if (AwardstaffInd == "X") {
            //         that.getView().byId("idPromotionDet").setTitle("Promotion Process : " + new Date(oData.results[0].PromStartDate).getFullYear() +
            //             "-" + new Date(oData.results[0].PromEndDate).getFullYear() + ", " + oData.results[0].ScaleFrom + " to " + oData.results[0].ScaleTo);
            //     }

            // },

            // Adii (12.09.2025)

            _fGetPromProcessDataSuccess: function (oData) {

                if (!oData || !oData.results || oData.results.length === 0) {
                    return;
                }

                var isPhone = sap.ui.Device.system.phone;
                var oForm = that.getView().byId("idPromotionDet");

                var oProcess = oData.results[0];

                var titleText = "Promotion Process";

                if (oProcess.PromStartDate && oProcess.PromEndDate) {

                    var startYear = new Date(oProcess.PromStartDate).getFullYear();
                    var endYear = new Date(oProcess.PromEndDate).getFullYear();

                    if (AwardstaffInd === "X") {

                        titleText =
                            "Promotion Process : " +
                            startYear + "-" +
                            endYear + ", " +
                            (oProcess.ScaleFrom || "") +
                            " to " +
                            (oProcess.ScaleTo || "");

                    } else {

                        titleText =
                            "Promotion Process : " +
                            (startYear + 1) + "-" +
                            (endYear + 1) + ", " +
                            (oProcess.ScaleFrom || "") +
                            " to " +
                            (oProcess.ScaleTo || "");
                    }
                }

                if (isPhone) {

                    oForm.setTitle("");

                    if (!that._oMobileTitleText3) {

                        that._oMobileTitleText3 = new sap.m.Text({
                            text: titleText,
                            wrapping: true,
                            maxLines: 4
                        });

                        oForm.insertContent(that._oMobileTitleText3, 0);

                    } else {

                        that._oMobileTitleText3.setText(titleText);
                    }

                } else {

                    oForm.setTitle(titleText);
                }
            },


            // _fGetPromProcessDataSuccess: function (oData) {
            //     if (oData) {
            //         var isPhone = sap.ui.Device.system.phone;
            //         var oForm = that.getView().byId("idPromotionDet");

            //         var titleText = "Promotion Process : " +
            //             (new Date(oData.results[0].PromStartDate).getFullYear() + 1) + "-" +
            //             (new Date(oData.results[0].PromEndDate).getFullYear() + 1) + ", " +
            //             oData.results[0].ScaleFrom + " to " + oData.results[0].ScaleTo;

            //         if (AwardstaffInd == "X") {
            //             titleText = "Promotion Process : " +
            //                 new Date(oData.results[0].PromStartDate).getFullYear() + "-" +
            //                 new Date(oData.results[0].PromEndDate).getFullYear() + ", " +
            //                 oData.results[0].ScaleFrom + " to " + oData.results[0].ScaleTo;
            //         }

            //         if (isPhone) {
            //             oForm.setTitle("");

            //             if (!that._oMobileTitleText3) {
            //                 that._oMobileTitleText3 = new sap.m.Text({
            //                     text: titleText,
            //                     wrapping: true,
            //                     maxLines: 4
            //                 });
            //                 oForm.insertContent(that._oMobileTitleText3, 0);
            //             } else {
            //                 that._oMobileTitleText3.setText(titleText);
            //             }
            //         } else {
            //             oForm.setTitle(titleText);
            //         }
            //     }
            // },

            _fGetReqDataSuccess: function (oData) {
                // debugger;

                var empNm = "";

                that.PromotionReqLocalMDL = oData;
                sap.ui.core.BusyIndicator.hide();

                AwardstaffInd = oData.AwardstaffInd;

                // Commented for officers 
                // if(oData.AppliedForGrade == "CLERK"){
                //     that.getView().byId("idQualificationUpdate").setVisible(true);
                // }else{
                //     that.getView().byId("idQualificationUpdate").setVisible(false);
                // }

                that.getView().getModel("PromotionReqLocalMDL").setData(that.PromotionReqLocalMDL);
                if (oData.ApproverToPersonal) {
                    empNm = oData.ApproverToPersonal.EmployeeName;
                }


                if (oData.ApproverToPersonal.ExServiceStat == "Yes" || oData.ApproverToPersonal.ExServiceStat == "yes") {
                    that.getView().byId("idMSyear").setVisible(true);
                    that.getView().byId("idMSName").setVisible(true);
                }

                // that.getView().byId("idCheckBoxRuralDeclar").setText("I " + empNm + " hereby declare that I will abide by the officer promotion policy of the Bank and shall not refuse Rural/Semi-urban posting under any circumstances as required by promotion guidelines.");
                // that.getView().byId("idCheckBoxDeclar").setText("I " + empNm + " hereby declare that the above information submitted by me is true to my knowledge. If the above information is found incomplete/incorrect, I may be considered as disqualified for promotion.");
                if (oData.AwardstaffInd == "X") {
                    // that.getView().byId("idCheckBoxRuralDeclar").setText("I " + empNm + " hereby declare that I will abide by the Award Staff promotion policy of the Bank and shall not refuse Rural/Semi-urban posting under any circumstances as required by promotion guidelines.");
                    that.getView().byId("idCheckBoxRuralDeclar").setText("I " + empNm + " hereby declare that I will abide by the Award Staff promotion policy of the Bank.");
                    that.getView().byId("idCheckBoxDeclar").setText("I " + empNm + " hereby declare that the above information submitted by me is true to my knowledge. If the above information is found incomplete/incorrect, I may be disqualified for participating in promotion process.");
                }
                else {
                    that.getView().byId("idCheckBoxRuralDeclar").setText("I " + empNm + " hereby declare that I will abide by the Officer promotion policy of the Bank.");
                    that.getView().byId("idCheckBoxDeclar").setText("I " + empNm + " hereby declare that the above information submitted by me is true to my knowledge. If the above information is found incomplete/incorrect, I may be disqualified for participating in promotion process.");
                }
            },

            _fBackEndInvocationError: function (response) {

                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;

                } 
                else {
                    sMsg = response.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },


            onPressSubmit: function () {

                const currDt = new Date();

                that.PromotionReqLocalMDL.StatusChangeDt = currDt;

                if (that.PromotionReqLocalMDL.CurrentApproverLevel == "1") {
                    that.PromotionReqLocalMDL.Approver1StatChangeDate = currDt;
                } else {
                    that.PromotionReqLocalMDL.Approver2StatChangeDate = currDt;
                }

                if (that.PromotionReqLocalMDL.CurrentApproverLevel == "1") {
                    that.PromotionReqLocalMDL.Approver1Comment1 = this.comments;
                    // that.PromotionReqLocalMDL.Approver1Comment2 = this.comments;
                } else {
                    that.PromotionReqLocalMDL.Approver2Comment1 = this.comments;
                }

                if (this.getView().byId("idApprvrComments").getValue() == "" || this.PromotionReqLocalMDL.Status == "01") {
                    sap.m.MessageBox.error("Please provide your comments with your action on request");
                } else {
                    this.getOwnerComponent().getModel().create("/ApplApproverSet", that.PromotionReqLocalMDL, {
                        success: jQuery.proxy(this._fcreateSuccess, this),
                        error: jQuery.proxy(this._fnError, this)
                    });
                }
            },

            _fcreateSuccess: function () {

                MessageBox.success(that.mssgToast, {
                    // title : sTitle,
                    initialFocus: sap.m.MessageBox.Action.OK,
                    onClose: function (sButton) {
                        if (sButton === MessageBox.Action.OK) {
                            // Do something

                            that.getView().byId("idApprvr1CommentsHistry").setValue("");
                            // that.getView().byId("idApprvr2CommentsHistry").setValue("");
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
                alert("error - Application not updated");
            },

            rejectApl: function () {

                this.mssgToast = "Application rejected successfully";
                that.PromotionReqLocalMDL.Status = "03";
                if (that.PromotionReqLocalMDL.CurrentApproverLevel == "1") {
                    that.PromotionReqLocalMDL.Approver1Status = "03";
                } else {
                    that.PromotionReqLocalMDL.Approver2Status = "03";
                }

            },
            returnApl: function () {

                this.mssgToast = "Application returned successfully";
                that.PromotionReqLocalMDL.Status = "04";
                if (that.PromotionReqLocalMDL.CurrentApproverLevel == "1") {
                    that.PromotionReqLocalMDL.Approver1Status = "04";
                } else {
                    that.PromotionReqLocalMDL.Approver2Status = "04";
                }
            },
            apprvApl: function () {

                this.mssgToast = "Application forwarded successfully";
                that.PromotionReqLocalMDL.Status = "02";
                if (that.PromotionReqLocalMDL.CurrentApproverLevel == "1") {
                    that.PromotionReqLocalMDL.Approver1Status = "02";
                } else {
                    that.PromotionReqLocalMDL.Approver2Status = "02";
                }
            },
            handleLiveChange: function () {

                this.comments = this.getView().byId("idApprvrComments").getValue();
            },
        });
    });
