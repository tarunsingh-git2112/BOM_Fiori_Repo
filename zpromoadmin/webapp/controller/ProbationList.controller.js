sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
],

    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Fragment, Filter, FilterOperator, JSONModel, MessageToast, MessageBox) {
        "use strict";
        var that;
        return Controller.extend("zpromoadmin.controller.ProbationList", {
            onInit: function () {

                this.getOwnerComponent().getRouter().getRoute("probationList").attachPatternMatched(this._onObjectMatched, this);

                var PromotionReqMDL = new JSONModel([]);
                var StatusMDL = new JSONModel([]);
                var ProbationMDL = new JSONModel([]);

                this.getView().setModel(StatusMDL, "StatusMDL");
                StatusMDL.setSizeLimit("10000");

                this.getView().setModel(PromotionReqMDL, "PromotionReqMDL");
                PromotionReqMDL.setSizeLimit("10000");

                this.getView().setModel(ProbationMDL, "ProbationMDL");
                ProbationMDL.setSizeLimit("10000");

            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("PromotionReqMDL").setProperty("/fullScreen", false);
                this.getView().getModel("PromotionReqMDL").setProperty("/exitFullScreen", true);
            },
            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("PromotionReqMDL").setProperty("/fullScreen", true);
                this.getView().getModel("PromotionReqMDL").setProperty("/exitFullScreen", false);

            },
            onBeforeRendering: function () {
                debugger;
                // that = this;
                this.loadPromotionList();
                this.loadProbationList();

            },
            loadProbationList: function () {
                debugger;

                this.getView().getModel("probation").read("/ProbationSet", {
                    // filters: [filterCurrAprvr],
                    success: (that._fGetProbReqDataSuccess),
                    error: (that._fBackEndInvocationError1)
                });

            },
            loadPromotionList: function () {
                that = this;

                if (this.mssgToast) {
                    MessageToast.show(this.mssgToast);
                    this.mssgToast = "";
                }
                var filterStsIdnt = new sap.ui.model.Filter({
                    path: "Identifier",
                    operator: sap.ui.model.FilterOperator.EQ,
                    value1: "Status"
                });

                //    for testing not to transport
                var filterCurrAprvr = new sap.ui.model.Filter({
                    path: "CurrentApprover",
                    operator: sap.ui.model.FilterOperator.EQ,
                    // value1: "23948"
                    value1: "16893"
                });

                this.getView().getModel().read("/ApplApproverSet", {
                    filters: [filterCurrAprvr],
                    success: (that._fGetReqDataSuccess),
                    error: (that._fBackEndInvocationError)
                });



                this.getView().getModel().read("/ValueHelpSet", {
                    filters: [filterStsIdnt],
                    success: function (oData) {
                        debugger;
                        that.getView().getModel("StatusMDL").setData(oData);
                    },
                    error: function (oError) {
                        debugger;
                    }
                });
            },
            _onObjectMatched() {
                debugger;
                this.loadPromotionList();
                this.loadProbationList();
                this.handleFullScreen();

            },

            test: function () {
                debugger;
                // MessageToast.show(this.mssgToast);
                MessageBox.success("Promotion application approved succesfully");

                this.toDetail();
            },

            _fGetReqDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.PromotionReqMDL = oData;

                that.getView().getModel("PromotionReqMDL").setData(that.PromotionReqMDL);


                //   var  RuralServiceTableMDL = new JSONModel(oData.RequestorToRural);
                //   that.getView().setModel(RuralServiceTableMDL,"RuralServiceTableMDL");

                //   that.getView().byId("idCheckBoxRuralDeclar").setText("I "+ oData.RequestorToPersonal.EmployeeName+" hereby declare that I will abide by the GOI guidelines regarding promotion and shall not refuse Rural/Semi-urban posting under any circumstances as required by promotion guidelines.");

                //   that.getView().byId("idCheckBoxDeclar").setText("I "+ oData.RequestorToPersonal.EmployeeName+" hereby declare that the above information submitted by me is true to my knowledge. If the above information is found incomplete/incorrect, I may be considered as disqualified for promotion.");

            },

            _fGetProbReqDataSuccess: function (oData) {
                debugger;
                sap.ui.core.BusyIndicator.hide();
                that.ProbationMDL = oData;

                that.getView().getModel("ProbationMDL").setData(that.ProbationMDL);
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
            },

            _fBackEndInvocationError1: function (response) {
                debugger;
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;

                } else {
                    sMsg = response.responseText;
                }
                // sap.m.MessageBox.error(sMsg);
            },

            toDetail: function (oEvent) {
                debugger;
                // var idIndex = oEvent.getSource().getId().split('-').length - 1;
                // var slctIndex = oEvent.getSource().getId().split('-')[idIndex];                         
                var Pernr = oEvent.getSource().getBindingContext("PromotionReqMDL").getObject().Pernr;
                var ApplNum = oEvent.getSource().mProperties.text;
                // var Pernr = "1";
                // var ApplNum = "1";   
                this.getOwnerComponent().getRouter().navTo("PromotionReqDet", {
                    ApplNum: ApplNum,
                    Pernr: Pernr
                });
            },
            toProbation: function (oEvent) {
                debugger;
                // var idIndex = oEvent.getSource().getId().split('-').length - 1;
                // var slctIndex = oEvent.getSource().getId().split('-')[idIndex];                         
                var EmployeeId = oEvent.getSource().getBindingContext("ProbationMDL").getObject().EmployeeId;
                var ApplNum = oEvent.getSource().mProperties.text;
                // var Pernr = "1";
                // var ApplNum = "1";   
                this.getOwnerComponent().getRouter().navTo("ProbationReview", {
                    // ApplNum: ApplNum,
                    EmployeeId: EmployeeId
                });
            },
            onSearch: function (oEvt) {
                debugger;
                var ApplicationNum = oEvt.getParameters('0').selectionSet[0].getValue();
                var Status = oEvt.getParameters('0').selectionSet[1].getValue();
                var EmployeeName = oEvt.getParameters('0').selectionSet[2].getValue();

                this.execFilter(ApplicationNum, Status, EmployeeName);

            },
            onClearFilters: function (oEvent) {
                debugger;
                this.getView().byId("idApplNum").setValue("");
                this.getView().byId("idEmpName").setValue("");
                this.getView().byId("idStatus").setValue("");
                this.getView().byId("idDRS").setValue("");

                this.oFilterApplDt = "";

                this.execFilter();
            },
            execFilter: function (ApplicationNum, Status, EmployeeName) {
                debugger;
                if (!ApplicationNum) {
                    ApplicationNum = "";
                }
                if (!Status) {
                    Status = "";
                }
                if (!EmployeeName) {
                    EmployeeName = "";
                }

                var oFilters = [];
                oFilters.push(new Filter("ApplicationNum", FilterOperator.Contains, ApplicationNum));
                oFilters.push(new Filter("StatusText", FilterOperator.Contains, Status));
                oFilters.push(new Filter("EmployeeName", FilterOperator.Contains, EmployeeName));
                if (this.oFilterApplDt) {
                    oFilters.push(this.oFilterApplDt);
                }

                this.byId("idPromotionAppl").getBinding("items").filter(oFilters);

            },
            handleChangeDate: function (oEvent) {
                debugger;
                var sFrom = oEvent.getParameter("from"),
                    sTo = oEvent.getParameter("to");

                this.oFilterApplDt = new Filter("ApplicationSubDate", FilterOperator.BT, sFrom, sTo);

            },

            onToggleInfoToolbar: function (oEvent) {
                var oTable = this.byId("idPromotionAppl");
                oTable.getInfoToolbar().setVisible(!oEvent.getParameter("pressed"));
            }
        });
    });
