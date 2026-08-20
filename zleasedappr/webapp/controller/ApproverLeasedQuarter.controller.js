sap.ui.define(
    [
        "sap/ui/core/mvc/Controller",
        "sap/ui/model/json/JSONModel",
        "sap/ui/core/routing/History",
        "sap/ui/model/Filter",
        "sap/ui/model/FilterOperator",
        "sap/m/Dialog",
        "sap/m/Label",
        "sap/m/Text",
        "sap/m/TextArea",
        "sap/m/Button",
        "sap/m/MessageToast",
        "sap/m/MessageBox",
        "sap/m/library",
        "sap/m/UploadCollectionParameter",
        "sap/m/upload/Uploader",
    ],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, History, Filter, FilterOperator, Dialog, Label, Text, TextArea, Button, MessageToast, MessageBox, MobileLibrary, UploadCollectionParameter, Uploader) {
        "use strict";

        var that, sPernr, sReqid, reqLevel, LeaseQuarterRequestMDL, ReqStatus, oServiceModel, excelContent = [], ApproverLevel, EligibleAmt, ApprRentamt, ApprRentamt1, EligibleMain, ApprMainamt, EligibleDep, Depamt, EligibleBro, Broamt,
            totalrent, totalrent1, totalrent2, AdditionRent, EligibleAmt1, EligibleDep1, EligibleBro1;

        return Controller.extend("zleasedappr.controller.ApproverLeasedQuarter", {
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
                                    text: "Approve",
                                    type: "Accept",
                                    visible: "{oGlobalModel>/Submit}",
                                    press: this.onPressApprove.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject",
                                    type: "Reject",
                                    visible: "{oGlobalModel>/Submit}",
                                    press: this.onPressReject.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }

                this.getOwnerComponent().getRouter().getRoute('ApproverLeasedQuarter').attachPatternMatched(this._onObjectMatched, this);
            },
            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("Main", {}, true);
            },
            _onObjectMatched: function (oEvent) {

                that = this;
                var oArgs;
                oArgs = oEvent.getParameter("arguments");
                sReqid = oArgs.ReqId;
                reqLevel = oArgs.reqLevel;
                sPernr = oArgs.sPernr;


                // Lease Quarter Model
                LeaseQuarterRequestMDL = new JSONModel([]);
                this.getView().setModel(LeaseQuarterRequestMDL, "LeaseQuarterRequestMDL");

                // Landlord Details
                var LandlordMDL = new JSONModel([]);
                this.getView().setModel(LandlordMDL, "LandlordMDL");

                // Rent Details
                var RentMDL = new JSONModel([]);
                this.getView().setModel(RentMDL, "RentMDL");

                //Attached Bills
                var AttachMAttachModelodel = new sap.ui.model.json.JSONModel([]);
                AttachMAttachModelodel.setData([]);
                this.Headerdata = [];

                var AttachModel = new JSONModel([]);
                this.getView().setModel(AttachModel, "AttachModel");

                //Attachment for onAttachmentPressapprover
                var obj = {
                    "Attachments": []
                };

                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel();

                that.getView().getModel("oGlobalModel").setProperty("/Submit", true);


                that.getView().getModel("oGlobalModel").setProperty("/Approver1", false);
                that.getView().getModel("oGlobalModel").setProperty("/Approver2", false);
                that.getView().getModel("oGlobalModel").setProperty("/Approver3", false);

                that.getView().getModel("oGlobalModel").setProperty("/EditableApprover1", false);
                that.getView().getModel("oGlobalModel").setProperty("/EditableApprover2", false);
                that.getView().getModel("oGlobalModel").setProperty("/EditableApprover3", false);

                that.getView().getModel("oGlobalModel").setProperty("/ApproverComment1", false);
                that.getView().getModel("oGlobalModel").setProperty("/ApproverComment2", false);
                that.getView().getModel("oGlobalModel").setProperty("/ApproverComment3", false);

                that.getView().getModel("oGlobalModel").setProperty("/Comment1", false);
                that.getView().getModel("oGlobalModel").setProperty("/Comment2", false);
                that.getView().getModel("oGlobalModel").setProperty("/Comment3", false);


                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                //Displaying Header details
                oBackEndModel.read("/LeaseQuarterRequestSet(Reqid='" + sReqid + "')", {
                    // filters: aFiltersNew,
                    success: (that._fGetLeasedItemSetSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // Displaying Landlord Details
                var LFiltersNew = [];
                LFiltersNew.push(new sap.ui.model.Filter("Reqid", sap.ui.model.FilterOperator.EQ, sReqid));
                oBackEndModel.read("/LandlordSet()", {
                    filters: LFiltersNew,
                    success: (that._fGetLandlordItemSetSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // Displaying Rent Details
                var RFiltersNew = [];
                RFiltersNew.push(new sap.ui.model.Filter("Reqid", sap.ui.model.FilterOperator.EQ, sReqid));
                oBackEndModel.read("/RentdetailsSet()", {
                    filters: RFiltersNew,
                    success: (that._fGetRentItemSetSuccess),
                    error: (that._fBackEndInvocationError)
                });


                // Displaying Attachment Details
                var AFiltersNew = [];
                AFiltersNew.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, sReqid));
                AFiltersNew.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                oBackEndModel.read("/AttachSet()", {
                    filters: AFiltersNew,
                    success: (that._fGetAttachmentItemSetSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // Download list
                var DFiltersNew = [];

                oBackEndModel.read("/AttachSet()", {
                    filters: AFiltersNew,
                    success: (that._fGetAttachmentItemSetSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetLeasedItemSetSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("LeaseQuarterRequestMDL").setData(oData);
                that.Headerdata.push(oData);

                if (oData.Counter == "0") {
                    that.getView().byId("idStaff").setValue("No application made");
                }

                else if (oData.Counter == "99") {
                    that.getView().byId("idwaiting").setValue(0);
                    that.getView().byId("idStaff").setValue("Quarter is Already allotted");
                }
                else {
                    that.getView().byId("idStaff").setValue("Application is in progess");
                }

                ApproverLevel = oData.CurrentApprovalLevel;
                that.fnButtonVisibility();

                EligibleAmt1 = that.getView().getModel("LeaseQuarterRequestMDL").getData().EligibleAmount;
                AdditionRent = that.getView().getModel("LeaseQuarterRequestMDL").getData().AdditionalLimit;
                EligibleMain = that.getView().getModel("LeaseQuarterRequestMDL").getData().MaintEligibleAmt;
                EligibleDep1 = that.getView().getModel("LeaseQuarterRequestMDL").getData().DepositEligibleAmt;
                EligibleBro1 = that.getView().getModel("LeaseQuarterRequestMDL").getData().BrokerageEligibleAmt;

                EligibleAmt = Number(EligibleAmt1) + Number(AdditionRent);
                EligibleDep = Number(EligibleDep1) + 3 * (Number(AdditionRent));
                EligibleBro = Number(EligibleBro1) + Number(AdditionRent);
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            _fGetLandlordItemSetSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("LandlordMDL").setData(oData.results);
            },

            _fGetRentItemSetSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("RentMDL").setData(oData.results);
                totalrent = 0,
                    totalrent1 = 0,
                    totalrent2 = 0;
                if (oData.results[0]) {
                    totalrent = Number(oData.results[0].Rent) + Number(oData.results[0].Maintenance);
                }
                if (oData.results[1]) {
                    totalrent1 = Number(oData.results[1].Rent) + Number(oData.results[1].Maintenance);
                }
                if (oData.results[2]) {
                    totalrent2 = Number(oData.results[2].Rent) + Number(oData.results[2].Maintenance);
                }
                if (ApproverLevel == "1") {
                    var oTableColumn = that.getView().byId("idApprover1");
                    var row = oTableColumn.mAggregations.items;
                    for (var r = 0; r < row.length; r++) {
                        if (r == 0) {
                            // do nothing
                        } else if ((r == 1 || r == 2)) {
                            oTableColumn.mAggregations.items[r].mAggregations.cells[5].mProperties.editable = false;
                            oTableColumn.mAggregations.items[r].mAggregations.cells[6].mProperties.editable = false;
                        }
                    }
                }
                if (ApproverLevel == "2") {
                    var oTableColumn = that.getView().byId("idApprover2");
                    var row = oTableColumn.mAggregations.items;
                    for (var r = 0; r < row.length; r++) {
                        if (r == 0) {
                            // do nothing
                        } else if ((r == 1 || r == 2)) {
                            oTableColumn.mAggregations.items[r].mAggregations.cells[5].mProperties.editable = false;
                            oTableColumn.mAggregations.items[r].mAggregations.cells[6].mProperties.editable = false;
                        }
                    }
                }

                if (ApproverLevel == "3") {
                    var oTableColumn = that.getView().byId("idApprover3");
                    var row = oTableColumn.mAggregations.items;
                    for (var r = 0; r < row.length; r++) {
                        if (r == 0) {
                            // do nothing
                        } else if ((r == 1 || r == 2)) {
                            oTableColumn.mAggregations.items[r].mAggregations.cells[5].mProperties.editable = false;
                            oTableColumn.mAggregations.items[r].mAggregations.cells[6].mProperties.editable = false;
                        }
                    }

                    for (var i = 0; i < oData.results.length; i++) {
                        that.getView().getModel("RentMDL").getData()[i].Appr3RentBnkCnt = "";
                        that.getView().getModel("RentMDL").getData()[0].Appr3Deposit = "";
                        that.getView().getModel("RentMDL").getData()[0].Appr3Brokerage = "";
                        that.getView().getModel("RentMDL").refresh();
                    }
                }

            },

            _fGetAttachmentItemSetSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().getModel("AttachModel").setData(oData.results);
                that.getView().getModel("AttachModel").updateBindings();
            },

            fnButtonVisibility: function () {
                if (ApproverLevel == "1") {
                    that.getView().getModel("oGlobalModel").setProperty("/Approver1", true);
                    that.getView().getModel("oGlobalModel").setProperty("/EditableApprover1", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Approver2", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Approver3", false);

                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment1", true);
                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment2", false);
                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment3", false);

                    that.getView().getModel("oGlobalModel").setProperty("/Comment1", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Comment2", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Comment3", false);

                }
                if (ApproverLevel == "2") {
                    that.getView().getModel("oGlobalModel").setProperty("/Approver1", true);
                    that.getView().getModel("oGlobalModel").setProperty("/EditableApprover1", false);
                    that.getView().getModel("oGlobalModel").setProperty("/EditableApprover2", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Approver2", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Approver3", false);

                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment1", true);
                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment2", true);
                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment3", false);

                    that.getView().getModel("oGlobalModel").setProperty("/Comment1", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Comment2", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Comment3", false);

                }
                if (ApproverLevel == "3") {
                    that.getView().getModel("oGlobalModel").setProperty("/Approver1", true);
                    that.getView().getModel("oGlobalModel").setProperty("/EditableApprover1", false);
                    that.getView().getModel("oGlobalModel").setProperty("/EditableApprover2", false);
                    that.getView().getModel("oGlobalModel").setProperty("/EditableApprover3", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Approver2", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Approver3", true);

                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment1", true);
                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment2", true);
                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment3", true);

                    that.getView().getModel("oGlobalModel").setProperty("/Comment1", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Comment2", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Comment3", true);
                }
            },

            onChangeRent: function (oEvent) {
                // var totalself;
                var Path = oEvent.getSource().getBindingContext("RentMDL").getPath().split("/")[1];
                ApprRentamt = oEvent.getSource().mProperties.value;
                var reqRent = that.getView().getModel("RentMDL").getData()[Path].Rent;
                var reqMain = that.getView().getModel("RentMDL").getData()[Path].Maintenance;
                var TotalAmt = Number(reqRent) + Number(reqMain);
                if (ApprRentamt !== "") {
                    if (Number(EligibleAmt) < Number(reqRent)) {
                        if (Number(EligibleAmt) < Number(ApprRentamt)) {
                            var sMessage = "Your Rent Amount is greater than the Eligible Rent Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr1RentBnkCnt = '';
                        } else {
                            that.getView().getModel("RentMDL").getData()[Path].Appr1RentBnkCnt = parseFloat(ApprRentamt).toFixed(2);
                            var rent = that.getView().getModel("RentMDL").getData()[Path].Appr1RentBnkCnt;
                            var main = that.getView().getModel("RentMDL").getData()[Path].Appr1Maintenance;
                            var total = Number(rent) + Number(main);
                            if (TotalAmt > total) {
                                var totalself = Number(TotalAmt) - total;
                            } else {
                                var totalself = 0;
                            }
                            that.getView().getModel("RentMDL").getData()[Path].Appr1RentEmpCnt = parseFloat(totalself).toFixed(2);
                        }
                    }
                    else {
                        if (Number(reqRent) < Number(ApprRentamt)) {
                            var sMessage = "Your Rent Amount is greater than the Requested Rent Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr1RentBnkCnt = '';
                        } else {
                            that.getView().getModel("RentMDL").getData()[Path].Appr1RentBnkCnt = parseFloat(ApprRentamt).toFixed(2);
                            var rent = that.getView().getModel("RentMDL").getData()[Path].Appr1RentBnkCnt;
                            var main = that.getView().getModel("RentMDL").getData()[Path].Appr1Maintenance;
                            var total = Number(rent) + Number(main);
                            if (TotalAmt > total) {
                                var totalself = Number(TotalAmt) - total;
                            } else {
                                var totalself = 0;
                            }
                            that.getView().getModel("RentMDL").getData()[Path].Appr1RentEmpCnt = parseFloat(totalself).toFixed(2);
                        }
                    }
                }
                that.getView().getModel("RentMDL").refresh();
            },

            onChangeMain: function (oEvent) {
                // var totalself;
                var Path = oEvent.getSource().getBindingContext("RentMDL").getPath().split("/")[1];
                ApprMainamt = oEvent.getSource().mProperties.value;
                var reqRent = that.getView().getModel("RentMDL").getData()[Path].Rent;
                var reqMaint = that.getView().getModel("RentMDL").getData()[Path].Maintenance;
                var TotalAmt = Number(reqRent) + Number(reqMaint);
                if (ApprMainamt !== "") {
                    if (Number(EligibleMain) < Number(reqMaint)) {
                        if (Number(EligibleMain) < Number(ApprMainamt)) {
                            var sMessage = "Your Society Maintenance Amount is greater than the Eligible Society Maintenance Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr1Maintenance = '';
                        }
                        else {
                            that.getView().getModel("RentMDL").getData()[Path].Appr1Maintenance = parseFloat(ApprMainamt).toFixed(2);
                            var rent = that.getView().getModel("RentMDL").getData()[Path].Appr1RentBnkCnt;
                            var main = that.getView().getModel("RentMDL").getData()[Path].Appr1Maintenance;
                            var total = Number(rent) + Number(main);
                            if (TotalAmt > total) {
                                var totalself = Number(TotalAmt) - total;
                            } else {
                                var totalself = 0;
                            }
                            that.getView().getModel("RentMDL").getData()[Path].Appr1RentEmpCnt = parseFloat(totalself).toFixed(2);
                        }
                    } else {
                        if (Number(reqMaint) < Number(ApprMainamt)) {
                            var sMessage = "Your Society Maintenance Amount is greater than the Requested Society Maintenance Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr1Maintenance = '';
                        }
                        else {
                            that.getView().getModel("RentMDL").getData()[Path].Appr1Maintenance = parseFloat(ApprMainamt).toFixed(2);
                            var rent = that.getView().getModel("RentMDL").getData()[Path].Appr1RentBnkCnt;
                            var main = that.getView().getModel("RentMDL").getData()[Path].Appr1Maintenance;
                            var total = Number(rent) + Number(main);
                            if (TotalAmt > total) {
                                var totalself = Number(TotalAmt) - total;
                            } else {
                                var totalself = 0;
                            }
                            that.getView().getModel("RentMDL").getData()[Path].Appr1RentEmpCnt = parseFloat(totalself).toFixed(2);
                        }
                    }
                }
                that.getView().getModel("RentMDL").refresh();
            },


            onChangeDep: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("RentMDL").getPath().split("/")[1];
                Depamt = oEvent.getSource().mProperties.value;
                var reqDep = that.getView().getModel("RentMDL").getData()[Path].Deposit;
                if (Depamt !== "") {
                    if (Number(EligibleDep) < Number(reqDep)) {
                        if (Number(EligibleDep) < Number(Depamt)) {
                            var sMessage = "Your Security Deposit Amount is greater than the Eligible Security Deposit Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr1Deposit = '';
                        }
                    }
                    else {
                        if (Number(reqDep) < Number(Depamt)) {
                            var sMessage = "Your Security Deposit Amount is greater than the Requested Security Deposit Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr1Deposit = '';
                        }
                        // else {
                        //     that.getView().getModel("RentMDL").getData()[Path].Appr1Deposit = parseFloat(reqDep).toFixed(2);
                        // }
                    }
                }
                that.getView().getModel("RentMDL").refresh();
            },

            onChangeBro: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("RentMDL").getPath().split("/")[1];
                Broamt = oEvent.getSource().mProperties.value;
                var reqBro = that.getView().getModel("RentMDL").getData()[Path].Brokerage;
                if (Broamt !== "") {
                    if (Number(EligibleBro) < Number(reqBro)) {
                        if (Number(EligibleBro) < Number(Broamt)) {
                            var sMessage = "Your Brokage Amount is greater than the Eligible Brokage Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr1Brokerage = '';
                        }

                    }
                    else {
                        if (Number(reqBro) < Number(Broamt)) {
                            var sMessage = "Your Brokage Amount is greater than the Requested Brokage Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr1Brokerage = '';
                        }
                    }
                }
                that.getView().getModel("RentMDL").refresh();
            },

            onChangeRent2: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("RentMDL").getPath().split("/")[1];
                ApprRentamt1 = oEvent.getSource().mProperties.value;
                // var reqRent1 = that.getView().getModel("RentMDL").getData()[0].Rent;
                var reqRent1 = that.getView().getModel("RentMDL").getData()[Path].Rent;
                var reqMain = that.getView().getModel("RentMDL").getData()[Path].Maintenance;
                var TotalAmt = Number(reqRent1) + Number(reqMain);
                if (ApprRentamt1 !== "") {
                    if (Number(EligibleAmt) < Number(reqRent1)) {
                        if (Number(EligibleAmt) < Number(ApprRentamt1)) {
                            var sMessage = "Your Rent Amount is greater than the Eligible Rent Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr2RentBnkCnt = '';
                        } else {
                            that.getView().getModel("RentMDL").getData()[Path].Appr2RentBnkCnt = parseFloat(ApprRentamt1).toFixed(2);
                            var rent = that.getView().getModel("RentMDL").getData()[Path].Appr2RentBnkCnt;
                            var main = that.getView().getModel("RentMDL").getData()[Path].Appr2Maintenance;
                            var total = Number(rent) + Number(main);
                            if (TotalAmt > total) {
                                var totalself = Number(TotalAmt) - total;
                            } else {
                                var totalself = 0;
                            }
                            that.getView().getModel("RentMDL").getData()[Path].Appr2RentEmpCnt = parseFloat(totalself).toFixed(2);
                        }
                    }
                    else {
                        if (Number(reqRent1) < Number(ApprRentamt1)) {
                            var sMessage = "Your Rent Amount is greater than the Requested Rent Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr2RentBnkCnt = '';
                        } else {
                            that.getView().getModel("RentMDL").getData()[Path].Appr2RentBnkCnt = parseFloat(ApprRentamt1).toFixed(2);
                            var rent = that.getView().getModel("RentMDL").getData()[Path].Appr2RentBnkCnt;
                            var main = that.getView().getModel("RentMDL").getData()[Path].Appr2Maintenance;
                            var total = Number(rent) + Number(main);
                            if (TotalAmt > total) {
                                var totalself = Number(TotalAmt) - total;
                            } else {
                                var totalself = 0;
                            }
                            that.getView().getModel("RentMDL").getData()[Path].Appr2RentEmpCnt = parseFloat(totalself).toFixed(2);
                        }
                    }
                }
                that.getView().getModel("RentMDL").refresh();
            },

            onChangeMain2: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("RentMDL").getPath().split("/")[1];
                ApprMainamt = oEvent.getSource().mProperties.value;
                // var reqMaint = that.getView().getModel("RentMDL").getData()[0].Maintenance;
                var reqRent = that.getView().getModel("RentMDL").getData()[Path].Rent;
                var reqMaint = that.getView().getModel("RentMDL").getData()[Path].Maintenance;
                var TotalAmt = Number(reqRent) + Number(reqMaint);
                if (ApprMainamt !== "") {
                    if (Number(EligibleMain) < Number(reqMaint)) {
                        if (Number(EligibleMain) < Number(ApprMainamt)) {
                            var sMessage = "Your Society Maintenance Amount is greater than the Eligible Society Maintenance Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr2Maintenance = '';
                        }
                        else {
                            that.getView().getModel("RentMDL").getData()[Path].Appr2Maintenance = parseFloat(ApprMainamt).toFixed(2);
                            var rent = that.getView().getModel("RentMDL").getData()[Path].Appr2RentBnkCnt;
                            var main = that.getView().getModel("RentMDL").getData()[Path].Appr2Maintenance;
                            var total = Number(rent) + Number(main);
                            if (TotalAmt > total) {
                                var totalself = Number(TotalAmt) - total;
                            } else {
                                var totalself = 0;
                            }
                            that.getView().getModel("RentMDL").getData()[Path].Appr2RentEmpCnt = parseFloat(totalself).toFixed(2);
                        }
                    } else {
                        if (Number(reqMaint) < Number(ApprMainamt)) {
                            var sMessage = "Your Society Maintenance Amount is greater than the Requested Society Maintenance Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr2Maintenance = '';
                        }
                        else {
                            that.getView().getModel("RentMDL").getData()[Path].Appr2Maintenance = parseFloat(ApprMainamt).toFixed(2);
                            var rent = that.getView().getModel("RentMDL").getData()[Path].Appr2RentBnkCnt;
                            var main = that.getView().getModel("RentMDL").getData()[Path].Appr2Maintenance;
                            var total = Number(rent) + Number(main);
                            if (TotalAmt > total) {
                                var totalself = Number(TotalAmt) - total;
                            } else {
                                var totalself = 0;
                            }
                            that.getView().getModel("RentMDL").getData()[Path].Appr2RentEmpCnt = parseFloat(totalself).toFixed(2);
                        }
                    }
                }
                that.getView().getModel("RentMDL").refresh();
            },

            onChangeDep2: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("RentMDL").getPath().split("/")[1];
                Depamt = oEvent.getSource().mProperties.value;
                var reqDep = that.getView().getModel("RentMDL").getData()[Path].Deposit;
                if (Depamt !== "") {
                    if (Number(EligibleDep) < Number(reqDep)) {
                        if (Number(EligibleDep) < Number(Depamt)) {
                            var sMessage = "Your Security Deposit Amount is greater than the Eligible Security Deposit Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr2Deposit = '';
                        }
                    }
                    else {
                        if (Number(reqDep) < Number(Depamt)) {
                            var sMessage = "Your Security Deposit Amount is greater than the Requested Security Deposit Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr2Deposit = '';
                        }
                        // else {
                        //     that.getView().getModel("RentMDL").getData()[Path].Appr2Deposit = parseFloat(reqDep).toFixed(2);
                        // }
                    }
                }
                that.getView().getModel("RentMDL").refresh();
            },

            onChangeBro2: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("RentMDL").getPath().split("/")[1];
                Broamt = oEvent.getSource().mProperties.value;
                var reqBro = that.getView().getModel("RentMDL").getData()[0].Brokerage;
                if (Broamt !== "") {
                    if (Number(EligibleBro) < Number(reqBro)) {
                        if (Number(EligibleBro) < Number(Broamt)) {
                            var sMessage = "Your Brokage Amount is greater than the Eligible Brokage Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr2Brokerage = '';
                        }
                        // else {                            
                        //     that.getView().getModel("RentMDL").getData()[Path].Appr2Brokerage = parseFloat(totalself).toFixed(2);
                        // }
                    }
                    else {
                        if (Number(reqBro) < Number(Broamt)) {
                            var sMessage = "Your Brokage Amount is greater than the Requested Brokage Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr2Brokerage = '';
                        }
                        // else {
                        //     that.getView().getModel("RentMDL").getData()[Path].Appr2Brokerage = parseFloat(totalself).toFixed(2);
                        // }
                    }
                }
                that.getView().getModel("RentMDL").refresh();
            },

            onChangeRent3: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("RentMDL").getPath().split("/")[1];
                ApprRentamt1 = oEvent.getSource().mProperties.value;
                // var reqRent1 = that.getView().getModel("RentMDL").getData()[0].Rent;
                var reqRent1 = that.getView().getModel("RentMDL").getData()[Path].Rent;
                var reqMain = that.getView().getModel("RentMDL").getData()[Path].Maintenance;
                var TotalAmt = Number(reqRent1) + Number(reqMain);
                if (ApprRentamt1 !== "") {
                    if (Number(EligibleAmt) < Number(reqRent1)) {
                        if (Number(EligibleAmt) < Number(ApprRentamt1)) {
                            var sMessage = "Your Rent Amount is greater than the Eligible Rent Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr3RentBnkCnt = '';
                        } else {
                            that.getView().getModel("RentMDL").getData()[Path].Appr3RentBnkCnt = parseFloat(ApprRentamt1).toFixed(2);
                            var rent = that.getView().getModel("RentMDL").getData()[Path].Appr3RentBnkCnt;
                            var main = that.getView().getModel("RentMDL").getData()[Path].Appr3Maintenance;
                            var total = Number(rent) + Number(main);
                            if (TotalAmt > total) {
                                var totalself = Number(TotalAmt) - total;
                            } else {
                                var totalself = 0;
                            }
                            that.getView().getModel("RentMDL").getData()[Path].Appr3RentEmpCnt = parseFloat(totalself).toFixed(2);
                        }
                    }
                    else {
                        if (Number(reqRent1) < Number(ApprRentamt1)) {
                            var sMessage = "Your Rent Amount is greater than the Requested Rent Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr3RentBnkCnt = '';
                        } else {
                            that.getView().getModel("RentMDL").getData()[Path].Appr3RentBnkCnt = parseFloat(ApprRentamt1).toFixed(2);
                            var rent = that.getView().getModel("RentMDL").getData()[Path].Appr3RentBnkCnt;
                            var main = that.getView().getModel("RentMDL").getData()[Path].Appr3Maintenance;
                            var total = Number(rent) + Number(main);
                            if (TotalAmt > total) {
                                var totalself = Number(TotalAmt) - total;
                            } else {
                                var totalself = 0;
                            }
                            that.getView().getModel("RentMDL").getData()[Path].Appr3RentEmpCnt = parseFloat(totalself).toFixed(2);
                        }
                    }
                }
                that.getView().getModel("RentMDL").refresh();
            },

            onChangeMain3: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("RentMDL").getPath().split("/")[1];
                ApprMainamt = oEvent.getSource().mProperties.value;
                var reqRent = that.getView().getModel("RentMDL").getData()[Path].Rent;
                var reqMaint = that.getView().getModel("RentMDL").getData()[Path].Maintenance;
                var TotalAmt = Number(reqRent) + Number(reqMaint);
                if (ApprMainamt !== "") {
                    if (Number(EligibleMain) < Number(reqMaint)) {
                        if (Number(EligibleMain) < Number(ApprMainamt)) {
                            var sMessage = "Your Society Maintenance Amount is greater than the Eligible Society Maintenance Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr3Maintenance = '';
                        }
                        else {
                            that.getView().getModel("RentMDL").getData()[Path].Appr3Maintenance = parseFloat(ApprMainamt).toFixed(2);
                            var rent = that.getView().getModel("RentMDL").getData()[Path].Appr3RentBnkCnt;
                            var main = that.getView().getModel("RentMDL").getData()[Path].Appr3Maintenance;
                            var total = Number(rent) + Number(main);
                            if (TotalAmt > total) {
                                var totalself = Number(TotalAmt) - total;
                            } else {
                                var totalself = 0;
                            }
                            that.getView().getModel("RentMDL").getData()[Path].Appr3RentEmpCnt = parseFloat(totalself).toFixed(2);
                        }
                    } else {
                        if (Number(reqMaint) < Number(ApprMainamt)) {
                            var sMessage = "Your Society Maintenance Amount is greater than the Requested Society Maintenance Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr3Maintenance = '';
                        }
                        else {
                            that.getView().getModel("RentMDL").getData()[Path].Appr3Maintenance = parseFloat(ApprMainamt).toFixed(2);
                            var rent = that.getView().getModel("RentMDL").getData()[Path].Appr3RentBnkCnt;
                            var main = that.getView().getModel("RentMDL").getData()[Path].Appr3Maintenance;
                            var total = Number(rent) + Number(main);
                            if (TotalAmt > total) {
                                var totalself = Number(TotalAmt) - total;
                            } else {
                                var totalself = 0;
                            }
                            that.getView().getModel("RentMDL").getData()[Path].Appr3RentEmpCnt = parseFloat(totalself).toFixed(2);
                        }
                    }
                }
                that.getView().getModel("RentMDL").refresh();
            },

            onChangeDep3: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("RentMDL").getPath().split("/")[1];
                Depamt = oEvent.getSource().mProperties.value;
                var reqDep = that.getView().getModel("RentMDL").getData()[Path].Deposit;
                if (Depamt !== "") {
                    if (Number(EligibleDep) < Number(reqDep)) {
                        if (Number(EligibleDep) < Number(Depamt)) {
                            var sMessage = "Your Security Deposit Amount is greater than the Eligible Security Deposit Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr3Deposit = '';
                        }
                    }
                    else {
                        if (Number(reqDep) < Number(Depamt)) {
                            var sMessage = "Your Security Deposit Amount is greater than the Requested Security Deposit Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr3Deposit = '';
                        }
                        // else {
                        //     that.getView().getModel("RentMDL").getData()[Path].Appr3Deposit = parseFloat(reqDep).toFixed(2);
                        // }
                    }
                }
                that.getView().getModel("RentMDL").refresh();
            },

            onChangeBro3: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("RentMDL").getPath().split("/")[1];
                Broamt = oEvent.getSource().mProperties.value;
                var reqBro = that.getView().getModel("RentMDL").getData()[Path].Brokerage;
                if (Broamt !== "") {
                    if (Number(EligibleBro) < Number(reqBro)) {
                        if (Number(EligibleBro) < Number(Broamt)) {
                            var sMessage = "Your Brokage Amount is greater than the Eligible Brokage Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr3Brokerage = '';
                        }
                        // else {                            
                        //     that.getView().getModel("RentMDL").getData()[Path].Appr3Brokerage = parseFloat(totalself).toFixed(2);
                        // }
                    }
                    else {
                        if (Number(reqBro) < Number(Broamt)) {
                            var sMessage = "Your Brokage Amount is greater than the Requested Brokage Amount";
                            MessageBox.error(sMessage, {
                                title: "Error"
                            });
                            that.getView().getModel("RentMDL").getData()[Path].Appr3Brokerage = '';
                        }
                        // else {
                        //     that.getView().getModel("RentMDL").getData()[Path].Appr3Brokerage = parseFloat(totalself).toFixed(2);
                        // }
                    }
                }
                that.getView().getModel("RentMDL").refresh();
            },

            //Attachment
            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                var sServiceURL = this.getView().getModel().sServiceUrl;
                var objfile = oEvent.oSource.mProperties.text;
                var filetype = obj.FileType;
                var sSource = sServiceURL + "/AttachSet(ReqId='" + sReqid + "',FileName='" + objfile + "',FileType='" + filetype + "')/$value";
                window.open(sSource);
                // window.open(obj.Uri);
            },

            // Payload Attachment
            onAttachmentPress: function (oEvent) {
                var oUploadCollection = oEvent.getSource();
                // oEvent.getSource().removeAllItems(); // not allowing multiple file upload
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                //files with same name - not allowed
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        MessageBox.success(msg, {
                            title: "Information"
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }
                }

                sap.m.MessageToast.show("File Selected");
                // For Files to base64 string array-----
                //	var j = 0;
                //	var filedata = [];
                excelContent = [];
                that = this;
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    // var viewId = this.getView().getId();
                    // var b = document.getElementById(viewId + "--UploadCollection");
                    //	b.addEventListener('change', handleFileSelect, false);
                    this.handleFileSelect(oEvent);
                } else {
                    //alert('The File APIs are not fully supported in this browser.');
                }
            },

            handleFileSelect: function (evt) {
                var ftype1;
                var filedata = [];
                var j = 0;
                //	var files = evt.target.files;
                var files = evt.getParameters().files;
                for (var i = 0; i < files.length; i++) {
                    var file = files[i];
                    var reader = new FileReader();
                    var Linum = j;
                    /*	var fname = files.item(name).name;
                        var fileName = files.item(name).name;
                        var ftype = files.item(name).type;*/
                    var fname = file.name;
                    var ftype = file.type;

                    ftype1 = ftype;

                    reader.onload = function (readerEvt) {
                        var binaryString;
                        if (!readerEvt) {
                            binaryString = reader.content;
                        } else {
                            binaryString = readerEvt.target.result;
                        }
                        var base64 = btoa(binaryString);
                        var xfdata = {
                            Linum: Linum.toString(),
                            Fname: fname.toString(),
                            Ftype: ftype1.toString(),
                            Fdata: base64
                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);
                        // aUploadedAtttachArray.push(xfdata);
                        var oModel = that.getView().getModel("ProjectData");
                        var oModelData = oModel.getData();
                        // oModelData.Attachments = []; // not allowing multiple file upload
                        oModelData.Attachments.push(xfdata);
                    };
                    if (FileReader.prototype.readAsBinaryString === undefined) {
                        FileReader.prototype.readAsBinaryString = function (
                            fileData) {
                            var binary = "";
                            var pt = this;
                            var reader = new FileReader();
                            reader.onload = function (readerEvt) {
                                var bytes = new Uint8Array(
                                    reader.result);
                                var length = bytes.byteLength;
                                for (var i = 0; i < length; i++) {
                                    binary += String.fromCharCode(bytes[i]);
                                }
                                pt.content = binary;
                                $(pt).trigger('onload');
                            };
                            reader.readAsArrayBuffer(fileData);
                            excelContent.push(filedata);
                            //		var fileName = filedata[0].Fname;

                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;

                }
            },

            onBeforeUploadStarts: function (oEvent) {
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var iLength = oModelData.Attachments.length;
                for (var k = 0; k < iLength; k++) {
                    var p = 0;
                    // Header Slug
                    var oCustomerHeaderSlug = new UploadCollectionParameter({
                        name: "slug",
                        value: oEvent.getParameter("fileName")
                    });
                    oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
                    var that = this;
                    var i = this.getView().getModel();
                    var c = new sap.m.UploadCollectionParameter({
                        name: "x-csrf-token",
                        value: i.getSecurityToken()
                    });
                    this.token = c.getProperty("value");
                    // this.slug = oModelData.Pernr + "," + oModelData.SelectedAddressKey + "," + oModelData.OtherPernr + "," + oModelData.Attachments[k].FileContent.name;
                    this.slug = sPernr + "|" + oModelData.Attachments[k].FileContent.name + "|" + sReqid;
                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    sap.ui.core.BusyIndicator.show(0);
                    jQuery.ajax({
                        type: "POST",
                        url: oServiceModel.sServiceUrl + "/AttachmentUploadSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: oModelData.Attachments[k].FileContent,
                        async: true,
                        success: function (e) {
                            p++;
                            // if (iLength === p) {
                            sap.ui.core.BusyIndicator.hide();
                            oModelData.Attachments = [];
                            // MessageToast.show("Uploaded successfully");
                            // }
                        },
                        error: function (e) {
                            sap.ui.core.BusyIndicator.hide();
                            var o = new DOMParser;
                            var a = o.parseFromString(e.responseText, "application/xml");
                            MessageToast.show(a.documentElement.textContent);
                            d.getView().getModel("ProjectData").refresh(true);
                        }
                    })
                }
            },


            onUploadComplete: function (oEvent) {
                var sUploadedFileName = oEvent.getParameter("files")[0].fileName;
                setTimeout(function () {
                    var oUploadCollection = this.getView().byId("UploadCollection");
                    for (var i = 0; i < oUploadCollection.getItems().length; i++) {
                        if (oUploadCollection.getItems()[i].getFileName() === sUploadedFileName) {
                            oUploadCollection.removeItem(oUploadCollection.getItems()[i]);
                            break;
                        }
                    }
                    // delay the success message in order to see other messages before
                    // MessageToast.show("Event uploadComplete triggered");
                }.bind(this), 8000);
            },

            //REIM new deduction - file length exceeds
            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },

            onFileDeleted: function (oEvent) {
                MessageToast.show("Event fileDeleted triggered");
            },

            //Approve Button
            onPressApprove: function () {
                var value = "APPROVED";
                this.onUpdateApprdata(value);
            },

            //Approve post/update call
            onUpdateApprdata: function (value, status) {
                // this.getView().byId("idBtnApprove").setEnabled(false);
                // var oALQHeadData = {};

                //Header Data
                this.Headerdata[0].ReqStatus = value;
                // this.Headerdata[0].RejectionReason = "";

                this.Headerdata[0].Counter = Number(LeaseQuarterRequestMDL.oData.Counter);
                this.Headerdata[0].ReqStatus = value;
                this.Headerdata[0].Comments = "";

                this.Headerdata[0].RequestToRentdetails = this.getView().getModel("RentMDL").getData();
                this.Headerdata[0].RequestToLandlord = this.getView().getModel("LandlordMDL").getData();

                this.Headerdata[0].Rent;
                // var oDatTime1 = new Date();
                // if(this.Headerdata[0].CurrentApprovalLevel == "1"){
                //     this.Headerdata[0].Approver1Date = new Date();
                //     this.Headerdata[0].Approver2Date = "";
                //     this.Headerdata[0].Approver3Date = "";
                // }
                // if(this.Headerdata[0].CurrentApprovalLevel == "2"){
                //     this.Headerdata[0].Approver1Date = "";
                //     this.Headerdata[0].Approver2Date = new Date();
                //     this.Headerdata[0].Approver3Date = "";
                // }
                // if(this.Headerdata[0].CurrentApprovalLevel == "3"){
                //     this.Headerdata[0].Approver1Date = "";
                //     this.Headerdata[0].Approver2Date = "";
                //     this.Headerdata[0].Approver3Date = new Date();
                // }
                // this.Headerdata[0].Approver1Date = oDatTime1;
                // this.Headerdata[0].Approver2Date = oDatTime1;
                // this.Headerdata[0].Approver3Date = oDatTime1;

                var oSTableData = this.getView().getModel("RentMDL").getProperty("/");

                if (oSTableData.length > 0) {
                    if (ApproverLevel == "1") {
                        for (let i = 0; i < oSTableData.length; i++) {
                            var TableRow = oSTableData[i];
                            if (TableRow.RentFrom == null ||
                                TableRow.RentTo == null ||
                                TableRow.Appr1RentBnkCnt == '' || TableRow.Appr1RentBnkCnt == '0.00' ||
                                TableRow.Appr1Deposit == '' ||
                                TableRow.Appr1Brokerage == '') {
                                var sMessage = "Please enter Rent Table details.";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                return;
                            }
                            // if (TableRow.RentFrom == null ||
                            //     TableRow.RentTo == null ||
                            //     TableRow.Appr1RentBnkCnt == '' || TableRow.Appr1RentBnkCnt == '0.00' ||
                            //     TableRow.Appr1Deposit == '' ||
                            //     TableRow.Appr1Maintenance == '' ||
                            //     TableRow.Appr1Brokerage == '') {
                            //     var sMessage = "Please enter Rent Table details.";
                            //     var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            //         .length;
                            //     sap.m.MessageBox.error(sMessage, {
                            //         styleClass: bCompact ? "sapUiSizeCompact" : "",
                            //     });
                            //     return;
                            // }
                        }
                    }
                    if (ApproverLevel == "2") {
                        for (let i = 0; i < oSTableData.length; i++) {
                            var TableRow = oSTableData[i];
                            if (TableRow.RentFrom == null ||
                                TableRow.RentTo == null ||
                                TableRow.Appr2RentBnkCnt == '' || TableRow.Appr2RentBnkCnt == '0.00' ||
                                TableRow.Appr2Deposit == '' ||
                                TableRow.Appr2Brokerage == '') {
                                var sMessage = "Please enter Rent Table details.";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                return;
                            }
                            // if (TableRow.RentFrom == null ||
                            //     TableRow.RentTo == null ||
                            //     TableRow.Appr2RentBnkCnt == '' || TableRow.Appr2RentBnkCnt == '0.00' ||
                            //     TableRow.Appr2Deposit == '' ||
                            //     TableRow.Appr2Maintenance == '' ||
                            //     TableRow.Appr2Brokerage == '') {
                            //     var sMessage = "Please enter Rent Table details.";
                            //     var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            //         .length;
                            //     sap.m.MessageBox.error(sMessage, {
                            //         styleClass: bCompact ? "sapUiSizeCompact" : "",
                            //     });
                            //     return;
                            // }
                        }
                    }
                    if (ApproverLevel == "3") {
                        for (let i = 0; i < oSTableData.length; i++) {
                            var TableRow = oSTableData[i];
                            if (TableRow.RentFrom == null ||
                                TableRow.RentTo == null ||
                                TableRow.Appr3RentBnkCnt == '' || TableRow.Appr3RentBnkCnt == '0.00' ||
                                TableRow.Appr3Deposit == '' ||
                                TableRow.Appr3Brokerage == '') {
                                var sMessage = "Please enter Rent Table details.";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                return;
                            }
                            // if (TableRow.RentFrom == null ||
                            //     TableRow.RentTo == null ||
                            //     TableRow.Appr3RentBnkCnt == '' || TableRow.Appr3RentBnkCnt == '0.00' ||
                            //     TableRow.Appr3Deposit == '' ||
                            //     TableRow.Appr3Maintenance == '' ||
                            //     TableRow.Appr3Brokerage == '') {
                            //     var sMessage = "Please enter Rent Table details.";
                            //     var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            //         .length;
                            //     sap.m.MessageBox.error(sMessage, {
                            //         styleClass: bCompact ? "sapUiSizeCompact" : "",
                            //     });
                            //     return;
                            // }
                        }
                    }
                }
                else {
                    var sMessage = "Please enter Rent Table details.";
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error(sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    return;
                }

                //Attachment payload

                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";
                //Remove deleted Attachments
                var UI_items = oUploadCollection.getItems();
                var oModelData = this.getView().getModel("ProjectData").getData();
                if (oModelData.Attachments.length > 0) {
                    for (var i = 0; i < oModelData.Attachments.length; i++) {
                        var attachFound = false;
                        var oModelData_fileName = oModelData.Attachments[i].Fname;
                        for (var j = 0; j < UI_items.length; j++) {
                            if (oModelData.Attachments[i].Fname == UI_items[j].getFileName()) {
                                attachFound = true;
                            }
                        }
                        if (attachFound == false) {
                            oModelData.Attachments.splice(i, 1);
                        }
                    }
                }

                //final attachment list - to be pushed with payload
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var aFinalAttachArray = [];
                for (var k = 0; k < oModelData.Attachments.length; k++) {

                    var aAttachObj = {
                        Pernr: sPernr,
                        ReqId: sReqid,
                        FileName: oModelData.Attachments[k].Fname,
                        FileType: "APPROVER",
                        CreateDate: null,
                        CreateTime: null,
                        Value: oModelData.Attachments[k].Fdata,
                        MimeType: oModelData.Attachments[k].Ftype,
                        Uri: '',
                        // Priority: "",
                        // Slart: ""
                    };
                    aFinalAttachArray.push(aAttachObj);
                }
                this.Headerdata[0].RequestToAttach = aFinalAttachArray;

                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);
                this.getView().byId("idBtnApprove").setEnabled(false);

                oBackEndModel.create(
                    "/LeaseQuarterRequestSet", this.Headerdata[0], {
                    success: (this._fupdateApprSuccess),
                    error: (this._fBackEndInvocationError1)
                });

            },

            _fupdateApprSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {
                    that.getView().byId("idBtnApprove").setEnabled(true);
                    sap.m.MessageBox.success("Request has been Approved", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("Main", {}, true);
                            }
                        }
                    });

                } else {
                    var sMsg = "Error occured at backend: unable to update";
                    sap.m.MessageBox.error(sMsg, {
                        title: "Error"
                    });
                }

            },

            _fBackEndInvocationError1: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idBtnApprove").setEnabled(true);
                sap.m.MessageToast.show("Error");
                var sMsg;
                if (JSON.parse(oData.responseText)) {
                    // sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    sMsg = JSON.parse(oData.responseText).error.message.value;
                } else {
                    sMsg = oData.responseText;
                }

                sap.m.MessageBox.error(sMsg, {
                    title: "Error",
                    actions: [sap.m.MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.getOwnerComponent().getRouter().navTo("Main", {}, true);
                        }
                    }
                });

            },

            //Reject Button
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject Leased Quarter',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Leased Quarter',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 250,
                            showExceededText: true
                        })
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Reject,
                        text: 'Reject',
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('rejectDialogTextarea').getValue();

                            if (self._sAprComments.trim() === "") {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("None");
                                oDialog.close();
                                self.onPressRejectcall(self._sAprComments);
                            }
                        }
                    }),

                    endButton: new Button({
                        text: 'Cancel',
                        press: function () {
                            oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();
                    }
                });

                oDialog.open();
            },

            onPressRejectcall: function (rejecttxt) {

                //Header Data
                this.Headerdata[0].Rent;
                this.Headerdata[0].ReqStatus = "REJECTED";
                this.Headerdata[0].Comments = rejecttxt;
                this.Headerdata[0].Counter = Number(LeaseQuarterRequestMDL.oData.Counter);

                this.Headerdata[0].RequestToRentdetails = this.getView().getModel("RentMDL").getData();
                this.Headerdata[0].RequestToLandlord = this.getView().getModel("LandlordMDL").getData();




                //Attachment payload

                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";

                //Remove deleted Attachments
                var UI_items = oUploadCollection.getItems();
                var oModelData = this.getView().getModel("ProjectData").getData();
                if (oModelData.Attachments.length > 0) {
                    for (var i = 0; i < oModelData.Attachments.length; i++) {
                        var attachFound = false;
                        var oModelData_fileName = oModelData.Attachments[i].Fname;
                        for (var j = 0; j < UI_items.length; j++) {
                            if (oModelData.Attachments[i].Fname == UI_items[j].getFileName()) {
                                attachFound = true;
                            }
                        }
                        if (attachFound == false) {
                            oModelData.Attachments.splice(i, 1);
                        }
                    }
                }

                //final attachment list - to be pushed with payload
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var aFinalAttachArray = [];
                for (var k = 0; k < oModelData.Attachments.length; k++) {

                    var aAttachObj = {
                        Pernr: sPernr,
                        ReqId: sReqid,
                        FileName: "",
                        FileType: "APPROVER",
                        CreateDate: null,
                        CreateTime: null,
                        Value: "",
                        MimeType: "",
                        Uri: '',
                        // Priority: "",
                        // Slart: ""
                    };
                    aFinalAttachArray.push(aAttachObj);
                }
                this.Headerdata[0].RequestToAttach = aFinalAttachArray;


                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);

                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/LeaseQuarterRequestSet", this.Headerdata[0], {
                    success: (this._fupdateRejSuccess),
                    error: (this._fBackEndInvocationError)
                });
            },



            // onPressRejectcall: function (rejecttxt) {
            //     this.Headerdata[0].ReqStatus = "REJECTED";
            //     this.Headerdata[0].Comments = rejecttxt;
            //     this.Headerdata[0].Counter = Number(LeaseQuarterRequestMDL.oData.Counter) || 0;

            //     this.Headerdata[0].RequestToRentdetails = this.getView().getModel("RentMDL").getData();
            //     this.Headerdata[0].RequestToLandlord = this.getView().getModel("LandlordMDL").getData();
            //     var oUploadCollection = this.getView().byId("UploadCollection");
            //     var UI_items = oUploadCollection.getItems();
            //     var oModelData = this.getView().getModel("ProjectData").getData();

            //     if (oModelData.Attachments && oModelData.Attachments.length > 0) {
            //         for (var i = 0; i < oModelData.Attachments.length; i++) {
            //             var attachFound = false;
            //             var oModelData_fileName = oModelData.Attachments[i].Fname;
            //             for (var j = 0; j < UI_items.length; j++) {
            //                 if (oModelData_fileName === UI_items[j].getFileName()) {
            //                     attachFound = true;
            //                     break;
            //                 }
            //             }
            //             if (!attachFound) {
            //                 oModelData.Attachments.splice(i, 1);
            //             }
            //         }
            //     }
            //     var sPernrSafe = typeof sPernr !== "undefined" && sPernr !== null && sPernr !== "" ? sPernr : "0";
            //     var sReqidSafe = typeof sReqid !== "undefined" && sReqid !== null && sReqid !== "" ? sReqid : "0";

            //     var aFinalAttachArray = [];
            //     var srcAttach = (oModelData.Attachments || []);
            //     for (var k = 0; k < srcAttach.length; k++) {
            //         aFinalAttachArray.push({
            //             Pernr: sPernrSafe,
            //             ReqId: sReqidSafe,
            //             FileName: srcAttach[k].Fname || "",
            //             FileType: "APPROVER",
            //             CreateDate: null,
            //             CreateTime: null,
            //             Value: "",
            //             MimeType: srcAttach[k].MimeType || "",
            //             Uri: srcAttach[k].Uri || ""
            //         });
            //     }
            //     this.Headerdata[0].RequestToAttach = aFinalAttachArray;
            //     var NUMERIC_KEYS_WHITELIST = [
            //         "Counter"
            //     ];

            //     var self = this;

            //     function isEmpty(v) {
            //         return v === undefined || v === null || (typeof v === "string" && v.trim() === "");
            //     }

            //     function isNumericLike(v) {
            //         if (typeof v === "number") return true;
            //         if (typeof v === "string") {
            //             var t = v.trim();
            //             if (t === "") return false;
            //             return !isNaN(t);
            //         }
            //         return false;
            //     }

            //     function shouldForceZero(key, val) {
            //         if (NUMERIC_KEYS_WHITELIST.length > 0) {
            //             return NUMERIC_KEYS_WHITELIST.indexOf(key) > -1 && isEmpty(val);
            //         }
            //         return isEmpty(val);
            //     }

            //     function normalizeObjectNumericsToZero(obj) {
            //         if (Array.isArray(obj)) {
            //             obj.forEach(normalizeObjectNumericsToZero);
            //             return;
            //         }
            //         if (!obj || typeof obj !== "object") return;

            //         Object.keys(obj).forEach(function (key) {
            //             var val = obj[key];
            //             if (val && typeof val === "object") {
            //                 normalizeObjectNumericsToZero(val);
            //                 return;
            //             }
            //             if (shouldForceZero(key, val)) {
            //                 if (NUMERIC_KEYS_WHITELIST.length > 0) {
            //                     obj[key] = 0;
            //                     return;
            //                 }
            //                 obj[key] = 0;
            //                 return;
            //             }
            //             if (typeof val === "number" && isNaN(val)) {
            //                 obj[key] = 0;
            //             } else if (typeof val === "string" && isNumericLike(val)) {
            //                 var n = Number(val);
            //                 if (isNaN(n)) {
            //                     obj[key] = 0;
            //                 } else {
            //                 }
            //             }
            //         });
            //     }
            //     normalizeObjectNumericsToZero(this.Headerdata[0]);
            //     var oBackEndModel = this.getOwnerComponent().getModel();
            //     oBackEndModel.setUseBatch(false);

            //     sap.ui.core.BusyIndicator.show(0);

            //     oBackEndModel.create("/LeaseQuarterRequestSet", this.Headerdata[0], {
            //         success: (this._fupdateRejSuccess),
            //         error: (this._fBackEndInvocationError)
            //     });
            // },

            _fupdateRejSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageBox.success("Request has been Rejected", {
                    title: "Information",
                    actions: [MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.getOwnerComponent().getRouter().navTo("Main", {}, true);
                        }
                    }
                });
            }
        });
    });