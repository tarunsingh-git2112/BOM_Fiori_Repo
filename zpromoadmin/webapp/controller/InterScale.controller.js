sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zpromoadmin/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
],

    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, MessageToast, MessageBox) {
        "use strict";
        var that, PromotionReqMDL, sFrom, sTo, sValueCutOfDate, switchUserFlag, ReqId, PromotionReqLocalMDL, ExecLunchClaimHistoryModel, sPernr, PromExamCenterModel, sOthersPerrn;
        return BaseController.extend("zpromoadmin.controller.InterScale", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("exeLunch").attachPatternMatched(this._onObjectMatched, this);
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

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onObjectMatched: function () {
                that = this;
                PromotionReqMDL = new JSONModel([]);
                this.getView().setModel(PromotionReqMDL, "PromotionReqMDL");
                PromotionReqMDL.setSizeLimit("10000");

                this.getView().getModel("PromotionReqMDL").setProperty("/fullScreen", true);
                this.getView().getModel("PromotionReqMDL").setProperty("/exitFullScreen", false);

                //Executive lunch Create Model
                PromotionReqLocalMDL = new JSONModel();
                this.getView().setModel(PromotionReqLocalMDL, "PromotionReqLocalMDL");
                PromotionReqLocalMDL.setSizeLimit("10000");

                //Exam center model

                PromExamCenterModel = new JSONModel();
                this.getView().setModel(PromExamCenterModel, "PromExamCenterModel");
                PromExamCenterModel.setSizeLimit("10000");

                // var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                //    sPernr = fnGetuser.substring(2, 7);

                sPernr = "16893"; // S4DK903769
                // sPernr = "23651";
                // sOthersPerrn = "";

                switchUserFlag = false;
                if (this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn") == undefined) {
                    sOthersPerrn = "";
                } else {
                    switchUserFlag = true;
                    sOthersPerrn = this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn");
                }


                // var aFilters = [];
                // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                // var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");

                // oBackEndModel.read("/ApplRequestorSet(ApplicationNum='',Pernr='" + sPernr + "')", {
                //     urlParameters: {
                //         "$expand": "RequestorToPersonal,RequestorToPosting,RequestorToQualification,RequestorToRural,RequestorToSabbatical,RequestorToDisciplinary,RequestorToDisability"
                //     },
                //     success: (that._fGetReqDataSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                // var aFilters1 = [];
                // aFilters1.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "CenterList"));


                // oBackEndModel.read("/ValueHelpSet", {
                //     filters: aFilters1,
                //     success: (that._fGetExamCenterDataSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                // oBackEndModel.read("/HEADERSet", {
                //      filters: aFilters,
                //     success: (that._fGetExecLunchHistoryDataSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                this.handleFullScreen();

            },

            NumberValidation: function (oEvent) {
                var numbers = /^[0-9]+$/;
                var inputtxt = this.getView().byId(oEvent.getParameters().id);
                if (inputtxt.getValue().match(numbers)) {

                } else {
                    sap.m.MessageBox.error("Please enter valid number (Decimal not allowed).");
                    inputtxt.setValue("");
                    return;
                }
            },

            onPressItem: function (oData) {
                sap.ui.core.BusyIndicator.hide();
            },

            _fGetExamCenterDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("PromExamCenterModel").setData(oData.results);
            },

            _fGetExecLunchHistoryDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();


                that.getView().getModel("ExecLunchClaimHistoryModel").setData(oData.results);
            },


            handleChangeDate: function (oEvent) {
                debugger;
                sFrom = oEvent.getParameter("from"),
                    sTo = oEvent.getParameter("to");

                //  sFrom.setDate(sFrom.getDate()+1);
                // sTo.setDate(sTo.getDate()+1);


                // if (sFrom != undefined) {
                //     that.getView().byId("DRS4").setValueState("Success");
                //     that.getView().byId("DRS2").setValueState("Success");
                //     that.getView().byId("DRS5").setValueState("Success");
                // } else {
                //     that.getView().byId("DRS4").setValueState("Error");
                //     that.getView().byId("DRS2").setValueState("Error");
                //     that.getView().byId("DRS5").setValueState("Error");
                // }

                //    this.oFilterApplDt = new Filter("ApplicationSubDate", FilterOperator.BT, sFrom, sTo);

            },

            handleChange: function (oEvent) {
                debugger;
                sValueCutOfDate = new Date(oEvent.getParameter("newValue"));

            },

            _onSave: function () {
                debugger;
                var aKey = this.getView().byId("idPromotion").getSelectedKey();

                var Payload = {};

                if (aKey == 'Sub Staff') {
                    var dateRange = this.getView().byId("DRS2").getValue();

                    // Payload.PromStartDate = new Date(dateRange.split("-")[0]);
                    // Payload.PromEndDate = new Date(dateRange.split("-")[1]);

                    Payload.PromStartDate = this.getView().byId("DRS2").getDateValue();

                    Payload.PromEndDate = this.getView().byId("DRS2").getSecondDateValue();

                    //     Payload.PromCutofDate = this.getView().byId("idDate1").getDateValue();
                    // Payload.PromCutofDate = this.getView().byId("idDate1").setDateValue(new Date(""+this.getView().byId("idDate1").getValue()+" 12:00:00"));

                    Payload.PromCutofDate = this.getView().byId("idDate1").getDateValue();

                    // Payload.PromCutofDate =  sValueCutOfDate;
                    Payload.ScaleFrom = this.getView().byId("idType").getSelectedKey();
                    Payload.ScaleTo = "CLERK";
                    Payload.MinEducation = this.getView().byId("idEdu").getValue();
                    // Payload.MinActivServic = this.getView().byId("idMinActive").getValue();
                    if (this.getView().byId("idMinActiveMonth").getValue() !== "") {
                        Payload.MinActivServic = this.getView().byId("idMinActive").getValue() + "." + this.getView().byId("idMinActiveMonth").getValue();
                    } else {
                        Payload.MinActivServic = this.getView().byId("idMinActive").getValue();
                    }
                    // Payload.Residuelservice = this.getView().byId("idResService").getValue();
                    if (this.getView().byId("idResServiceMonth").getValue() !== "") {
                        Payload.Residuelservice = this.getView().byId("idResService").getValue() + "." + this.getView().byId("idResServiceMonth").getValue();
                    } else {
                        Payload.Residuelservice = this.getView().byId("idResService").getValue();
                    }

                    Payload.PromChannel = this.getView().byId("idChannel").getValue();
                    //   Payload.ExServiceman = this.getView().byId("idExService").getValue();
                    if (this.getView().byId("idExServiceMonth").getValue() !== "") {
                        Payload.ExServiceman = this.getView().byId("idExService").getValue() + "." + this.getView().byId("idExServiceMonth").getValue();
                    } else {
                        Payload.ExServiceman = this.getView().byId("idExService").getValue();
                    }
                    Payload.WrtExamReq = this.getView().byId("idTest").getSelectedKey();
                    Payload.InterviewReq = this.getView().byId("idInter").getSelectedKey();
                    Payload.Vacancy = this.getView().byId("idNoPost").getValue();

                    if (Payload.PromStartDate == undefined || Payload.PromCutofDate == "" || Payload.ScaleFrom == "" ||
                        Payload.PromChannel == "" || Payload.MinActivServic == "") {
                        sap.m.MessageBox.error("Please fill mandatory fields !");
                        return;
                    }

                    Payload.PromStartDate.setDate(Payload.PromStartDate.getDate() + 1);
                    Payload.PromCutofDate.setDate(Payload.PromCutofDate.getDate() + 1);


                    this.getOwnerComponent().getModel().create("/SubStaffToClerkSet", Payload, {
                        success: jQuery.proxy(this._fcreateSuccessSave, this),
                        error: jQuery.proxy(this._fnError, this)
                    });
                }

                if (aKey == 'Clerk') {

                    var dateRange = this.getView().byId("DRS5").getValue();
                    // Payload.PromStartDate = new Date(dateRange.split("-")[0]);
                    // Payload.PromEndDate = new Date(dateRange.split("-")[1]);
                    // Payload.PromStartDate = sFrom;
                    // Payload.PromEndDate = sTo;
                    Payload.PromStartDate = this.getView().byId("DRS5").getDateValue();

                    Payload.PromEndDate = this.getView().byId("DRS5").getSecondDateValue();

                    //  Payload.PromCutofDate = this.getView().byId("idPick").getDateValue();
                    Payload.PromCutofDate = this.getView().byId("idPick").getDateValue();

                    Payload.ScaleFrom = "CLERK";
                    Payload.ScaleTo = "JMGS I";
                    Payload.PromChannel = this.getView().byId("idCh").getValue();

                    Payload.Education = this.getView().byId("idEdu2_1").getSelected() == true ? this.getView().byId("idEdu2_1").getText() : "";

                    if (this.getView().byId("idMaspYear1_Month").getValue() !== "") {
                        Payload.MinActivServic = this.getView().byId("idMaspYear1").getValue() + "." + this.getView().byId("idMaspYear1_Month").getValue();
                    } else {
                        Payload.MinActivServic = this.getView().byId("idMaspYear1").getValue() == "" ? "0" : this.getView().byId("idMaspYear1").getValue();
                    }

                    Payload.Education1 = this.getView().byId("idEdu2_2").getSelected() == true ? this.getView().byId("idEdu2_2").getText() : "";
                    //  Payload.MinActivServic2 = this.getView().byId("idMaspYear").getValue();
                    if (this.getView().byId("idMaspYear2_Month").getValue() !== "") {
                        Payload.MinActivServic1 = this.getView().byId("idMaspYear2").getValue() + "." + this.getView().byId("idMaspYear2_Month").getValue();
                    } else {
                        Payload.MinActivServic1 = this.getView().byId("idMaspYear2").getValue() == "" ? "0" : this.getView().byId("idMaspYear2").getValue();
                    }

                    Payload.Education2 = this.getView().byId("idEdu2_3").getSelected() == true ? this.getView().byId("idEdu2_3").getText() : "";
                    //  Payload.MinActivServic3 = this.getView().byId("idMaspYear").getValue();
                    if (this.getView().byId("idMaspYear3_Month").getValue() !== "") {
                        Payload.MinActivServic2 = this.getView().byId("idMaspYear3").getValue() + "." + this.getView().byId("idMaspYear3_Month").getValue();
                    } else {
                        Payload.MinActivServic2 = this.getView().byId("idMaspYear3").getValue() == "" ? "0" : this.getView().byId("idMaspYear3").getValue();
                    }

                    //  Payload.ExServiceman = this.getView().byId("idInpFactor").getValue();
                    if (this.getView().byId("idInpFactor_Month").getValue() !== "") {
                        Payload.ExServiceman = this.getView().byId("idInpFactor").getValue() + "." + this.getView().byId("idInpFactor_Month").getValue();
                    } else {
                        Payload.ExServiceman = this.getView().byId("idInpFactor").getValue();
                    }

                    if (this.getView().byId("idRes_Month").getValue() !== "") {
                        Payload.Residuelservice = this.getView().byId("idRes").getValue() + "." + this.getView().byId("idRes_Month").getValue();
                    } else {
                        Payload.Residuelservice = this.getView().byId("idRes").getValue();
                    }

                    // Payload.Residuelservice = this.getView().byId("idRes").getValue();
                    Payload.WrtExamReq = this.getView().byId("idTest2").getSelectedKey();
                    Payload.PiReq = this.getView().byId("idInter2").getSelectedKey();
                    Payload.Vacancy = this.getView().byId("idPost").getValue();

                    if (Payload.PromStartDate == undefined || Payload.ExServiceman == "" || Payload.Residuelservice == "" || Payload.ScaleFrom == ""
                        || Payload.ScaleTo == "" || Payload.PromChannel == "") {
                        sap.m.MessageBox.error("Please fill mandatory fields !");
                        return;

                    }

                    Payload.PromStartDate.setDate(Payload.PromStartDate.getDate() + 1);
                    Payload.PromCutofDate.setDate(Payload.PromCutofDate.getDate() + 1);


                    this.getOwnerComponent().getModel().create("/ClerkToOfficerSet", Payload, {
                        success: jQuery.proxy(this._fcreateSuccessSave, this),
                        error: jQuery.proxy(this._fnError, this)
                    });
                }



                if (aKey == 'Officer') {
                    var dateRange = this.getView().byId("DRS4").getValue();
                    // Payload.PromStartDate = new Date(dateRange.split("-")[0]);
                    // Payload.PromEndDate = new Date(dateRange.split("-")[1]);

                    // Payload.PromStartDate = sFrom;
                    // Payload.PromEndDate = sTo;
                    Payload.PromStartDate = this.getView().byId("DRS4").getDateValue();

                    Payload.PromEndDate = this.getView().byId("DRS4").getSecondDateValue();

                    Payload.ScaleFrom = this.getView().byId("idOfficerCat").getValue();
                    Payload.ScaleTo = this.getView().byId("idOfficerToCat").getValue();

                    //     Payload.PromCutofDate = this.getView().byId("idDatePick").getDateValue();
                    Payload.PromCutofDate = this.getView().byId("idDatePick").getDateValue();

                    //Payload.PromCutofDate = sValueCutOfDate;
                    Payload.AprNyrsValidat = this.getView().byId("idAparMarks").getValue();
                    Payload.AprLastCutoff = this.getView().byId("idMinAvg").getValue();
                    Payload.AprLastAverage = this.getView().byId("idMinAparMarks").getValue();

                    if (this.getView().byId("idResYear_Month").getValue() !== "") {
                        Payload.Residuelservice = this.getView().byId("idResYear").getValue() + "." + this.getView().byId("idResYear_Month").getValue();
                    } else {
                        Payload.Residuelservice = this.getView().byId("idResYear").getValue();
                    }

                    if (this.getView().byId("idMaspYr_Month").getValue() !== "") {
                        Payload.MinActivServic = this.getView().byId("idMaspYr").getValue() + "." + this.getView().byId("idMaspYr_Month").getValue();
                    } else {
                        Payload.MinActivServic = this.getView().byId("idMaspYr").getValue();
                    }

                    if (this.getView().byId("idRural_Month").getValue() !== "") {
                        Payload.Rural = this.getView().byId("idRural").getValue() + "." + this.getView().byId("idRural_Month").getValue();
                    } else {
                        Payload.Rural = this.getView().byId("idRural").getValue();
                    }

                    if (this.getView().byId("idSemiUrban_Month").getValue() !== "") {
                        Payload.Semiurban = this.getView().byId("idSemiUrban").getValue() + "." + this.getView().byId("idSemiUrban_Month").getValue();
                    } else {
                        Payload.Semiurban = this.getView().byId("idSemiUrban").getValue();
                    }
                    // Payload.Semiurban = this.getView().byId("idSemiUrban").getValue();
                    // Payload.Rural = this.getView().byId("idRural").getValue();
                    Payload.PromChannel = this.getView().byId("idChannel2").getValue();
                    Payload.WrtExamReq = this.getView().byId("idTest1").getSelectedKey();
                    Payload.PiReq = this.getView().byId("idInter1").getSelectedKey();
                    Payload.GdReq = this.getView().byId("idGroupDis").getSelectedKey();
                    Payload.Vacancy = this.getView().byId("idNoOfPost").getValue();

                    if (Payload.PromStartDate == undefined || Payload.Semiurban == "" || Payload.Rural == "" || Payload.Residuelservice == ""
                        || Payload.MinActivServic == "" || Payload.PromChannel == "" || Payload.PromCutofDate == "" || Payload.ScaleFrom == "" || Payload.ScaleTo == "") {
                        sap.m.MessageBox.error("Please fill mandatory fields !");
                        return;

                    }

                    Payload.PromStartDate.setDate(Payload.PromStartDate.getDate() + 1);
                    Payload.PromCutofDate.setDate(Payload.PromCutofDate.getDate() + 1);


                    this.getOwnerComponent().getModel().create("/InterOfficerSet", Payload, {
                        success: jQuery.proxy(this._fcreateSuccessSave, this),
                        error: jQuery.proxy(this._fnError, this)
                    });

                }



            },


            _fcreateSuccessSave: function (odata, response) {

                debugger;
                // MessageBox.success(that.mssgToast, {
                //     // title : sTitle,
                //     initialFocus: sap.m.MessageBox.Action.OK,

                // });
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {
                    //   sap.m.MessageToast.show("Request submitted successfully.");
                    MessageBox.success("Promotion Process Created successfully.", {
                        // title : sTitle,
                        initialFocus: sap.m.MessageBox.Action.OK,
                    });

                    that._onAdd();

                    var aFilters1 = [];
                    aFilters1 = (new sap.ui.model.Filter("PromStartDate", sap.ui.model.FilterOperator.GE, odata.PromStartDate));

                    var aFilters2 = [];
                    aFilters2 = (new sap.ui.model.Filter("PromEndDate", sap.ui.model.FilterOperator.LE, odata.PromEndDate));

                    var aSelectedKey = this.getView().byId("idPromotion").getSelectedKey();
                    if (aSelectedKey == 'Sub Staff') {
                        that.getOwnerComponent().getModel().read("/SubStaffToClerkSet", {
                            filters: [aFilters1, aFilters2],
                            success: (that._fGetExamCenterDataSuccess),
                            error: (that._fnError)
                        });
                    }
                    if (aSelectedKey == 'Clerk') {
                        that.getOwnerComponent().getModel().read("/ClerkToOfficerSet", {
                            filters: [aFilters1, aFilters2],
                            success: (that._fGetExamCenterDataSuccess),
                            error: (that._fnError)
                        });

                    }

                    if (aSelectedKey == 'Officer') {
                        that.getOwnerComponent().getModel().read("/InterOfficerSet", {
                            filters: [aFilters1, aFilters2],
                            success: (that._fGetExamCenterDataSuccess),
                            error: (that._fnError)
                        });

                    }
                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }


            },

            _onAdd1: function (event) {

                // var dateRange = this.getView().byId("DRS6").getValue();

                var datePicker1 = this.getView().byId("DP1").getDateValue();

                var datePicker2 = this.getView().byId("DP2").getDateValue();

                var PromStartDate = new Date(datePicker1);

                var PromEndDate = new Date(datePicker2);

                var aSelectedKey = this.getView().byId("idPromotion").getSelectedKey();
                if (aSelectedKey == 'Sub Staff') {


                    var aFilters1 = [];
                    aFilters1 = (new sap.ui.model.Filter("PromStartDate", sap.ui.model.FilterOperator.GE, PromStartDate));

                    var aFilters2 = [];
                    aFilters2 = (new sap.ui.model.Filter("PromEndDate", sap.ui.model.FilterOperator.LE, PromEndDate));

                    that.getOwnerComponent().getModel().read("/SubStaffToClerkSet", {
                        filters: [aFilters1, aFilters2],
                        success: (that._fGetExamCenterDataSuccess),
                        error: (that._fnError)
                    });


                }

                if (aSelectedKey == 'Clerk') {

                    var aFilters1 = [];
                    aFilters1 = (new sap.ui.model.Filter("PromStartDate", sap.ui.model.FilterOperator.GE, PromStartDate));

                    var aFilters2 = [];
                    aFilters2 = (new sap.ui.model.Filter("PromEndDate", sap.ui.model.FilterOperator.LE, PromEndDate));

                    that.getOwnerComponent().getModel().read("/ClerkToOfficerSet", {
                        filters: [aFilters1, aFilters2],
                        success: (that._fGetExamCenterDataSuccess),
                        error: (that._fnError)
                    });


                }

                if (aSelectedKey == 'Officer') {


                    aFilters1 = (new sap.ui.model.Filter("PromStartDate", sap.ui.model.FilterOperator.GE, PromStartDate));

                    var aFilters2 = [];
                    aFilters2 = (new sap.ui.model.Filter("PromEndDate", sap.ui.model.FilterOperator.LE, PromEndDate));

                    that.getOwnerComponent().getModel().read("/InterOfficerSet", {
                        filters: [aFilters1, aFilters2],
                        success: (that._fGetExamCenterDataSuccess),
                        error: (that._fnError)
                    });

                }


            },


            onItemPress: function (event) {

                var data = event.getSource().getBindingContext("PromExamCenterModel").getObject();
                var aSelectedKey = this.getView().byId("idPromotion").getSelectedKey();
                if (aSelectedKey == 'Sub Staff') {

                    this.getView().byId("DRS2").setValue(data.PromStartDate + data.PromEndDate);
                    this.getView().byId("idDate1").setValue(data.PromCutofDate);
                    this.getView().byId("idType").setValue(data.ScaleFrom);
                    this.getView().byId("idEdu").setValue(data.MinEducation);
                    // this.getView().byId("idMinActive").setValue(data.MinActivServic);
                    // this.getView().byId("idResService").setValue(data.Residuelservice);
                    this.getView().byId("idMinActive").setValue(data.MinActivServic.split(".")[0]);
                    this.getView().byId("idMinActiveMonth").setSelectedKey(data.MinActivServic.split(".")[1]);

                    this.getView().byId("idResService").setValue(data.Residuelservice.split(".")[0]);
                    this.getView().byId("idResServiceMonth").setSelectedKey(data.Residuelservice.split(".")[1]);

                    this.getView().byId("idExService").setValue(data.ExServiceman.split(".")[0]);
                    this.getView().byId("idExServiceMonth").setSelectedKey(data.ExServiceman.split(".")[1]);

                    this.getView().byId("idChannel").setValue(data.PromChannel);
                    this.getView().byId("idTest").setValue(data.WrtExamReq);
                    this.getView().byId("idInter").setValue(data.InterviewReq);
                    //this.getView().byId("idExService").setValue(data.ExServiceman);
                    this.getView().byId("idNoPost").setValue(data.Vacancy);

                    this.getView().byId("DRS2").setEnabled(false);
                    this.getView().byId("idDate1").setEnabled(false);
                    this.getView().byId("idType").setEnabled(false);
                    this.getView().byId("idEdu").setEnabled(false);
                    // this.getView().byId("idMinActive").setEnabled(false);
                    // this.getView().byId("idResService").setEnabled(false);
                    this.getView().byId("idChannel").setEnabled(false);
                    this.getView().byId("idTest").setEnabled(false);
                    this.getView().byId("idInter").setEnabled(false);
                    //this.getView().byId("idExService").setEnabled(false);

                    this.getView().byId("idMinActive").setEnabled(false);
                    this.getView().byId("idMinActiveMonth").setEnabled(false);
                    this.getView().byId("idResService").setEnabled(false);
                    this.getView().byId("idResServiceMonth").setEnabled(false);
                    this.getView().byId("idExService").setEnabled(false);
                    this.getView().byId("idExServiceMonth").setEnabled(false);

                    this.getView().byId("idNoPost").setEnabled(false);
                }

                if (aSelectedKey == 'Clerk') {
                    this.getView().byId("DRS5").setValue(data.PromStartDate + data.PromEndDate);
                    this.getView().byId("idPick").setValue(data.PromCutofDate);
                    this.getView().byId("idCh").setValue(data.PromChannel);
                    // this.getView().byId("idEdu2").setValue(data.Education);
                    // this.getView().byId("idMaspYear").setValue(data.MinActivServic);
                    // this.getView().byId("idInpFactor").setValue(data.ExServiceman);
                    // this.getView().byId("idRes").setValue(data.Residuelservice);

                    if (data.Education !== "") {
                        this.getView().byId("idEdu2_1").setSelected(true);
                    } else {
                        this.getView().byId("idEdu2_1").setSelected(false);
                    }
                    if (data.Education1 !== "") {
                        this.getView().byId("idEdu2_2").setSelected(true);
                    } else {
                        this.getView().byId("idEdu2_2").setSelected(false);
                    }
                    if (data.Education2 !== "") {
                        this.getView().byId("idEdu2_3").setSelected(true);
                    } else {
                        this.getView().byId("idEdu2_3").setSelected(false);
                    }

                    this.getView().byId("idMaspYear1").setValue(data.MinActivServic.split(".")[0]);
                    this.getView().byId("idMaspYear1_Month").setSelectedKey(data.MinActivServic.split(".")[1]);
                    this.getView().byId("idMaspYear2").setValue(data.MinActivServic1.split(".")[0]);
                    this.getView().byId("idMaspYear2_Month").setSelectedKey(data.MinActivServic1.split(".")[1]);
                    this.getView().byId("idMaspYear3").setValue(data.MinActivServic2.split(".")[0]);
                    this.getView().byId("idMaspYear3_Month").setSelectedKey(data.MinActivServic2.split(".")[1]);
                    this.getView().byId("idInpFactor").setValue(data.ExServiceman.split(".")[0]);
                    this.getView().byId("idInpFactor_Month").setSelectedKey(data.ExServiceman.split(".")[1]);
                    this.getView().byId("idRes").setValue(data.Residuelservice.split(".")[0]);
                    this.getView().byId("idRes_Month").setSelectedKey(data.Residuelservice.split(".")[1]);

                    this.getView().byId("idTest2").setValue(data.WrtExamReq);
                    this.getView().byId("idInter2").setValue(data.PiReq);
                    this.getView().byId("idPost").setValue(data.Vacancy)

                    this.getView().byId("DRS5").setEnabled(false);
                    this.getView().byId("idPick").setEnabled(false);
                    this.getView().byId("idCh").setEnabled(false);
                    this.getView().byId("idEdu2_1").setEnabled(false);
                    this.getView().byId("idEdu2_2").setEnabled(false);
                    this.getView().byId("idEdu2_3").setEnabled(false);
                    this.getView().byId("idMaspYear1").setEnabled(false);
                    this.getView().byId("idMaspYear1_Month").setEnabled(false);
                    this.getView().byId("idMaspYear2").setEnabled(false);
                    this.getView().byId("idMaspYear2_Month").setEnabled(false);
                    this.getView().byId("idMaspYear3").setEnabled(false);
                    this.getView().byId("idMaspYear3_Month").setEnabled(false);
                    this.getView().byId("idInpFactor").setEnabled(false);
                    this.getView().byId("idInpFactor_Month").setEnabled(false);
                    this.getView().byId("idRes").setEnabled(false);
                    this.getView().byId("idRes_Month").setEnabled(false);
                    this.getView().byId("idTest2").setEnabled(false);
                    this.getView().byId("idInter2").setEnabled(false);
                    this.getView().byId("idPost").setEnabled(false);
                }

                if (aSelectedKey == 'Officer') {
                    this.getView().byId("DRS4").setValue(data.PromStartDate + data.PromEndDate);
                    this.getView().byId("idOfficerCat").setValue(data.ScaleFrom);
                    this.getView().byId("idOfficerToCat").setValue(data.ScaleTo)
                    this.getView().byId("idDatePick").setValue(data.PromCutofDate);
                    this.getView().byId("idAparMarks").setValue(data.AprNyrsValidat);
                    this.getView().byId("idMinAvg").setValue(data.AprLastCutoff);
                    this.getView().byId("idMinAparMarks").setValue(data.AprLastAverage);

                    // this.getView().byId("idResYear").setValue(data.Residuelservice);
                    // this.getView().byId("idMaspYr").setValue(data.MinActivServic);
                    // this.getView().byId("idSemiUrban").setValue(data.Semiurban);
                    // this.getView().byId("idRural").setValue(data.Rural);

                    this.getView().byId("idResYear").setValue(data.Residuelservice.split(".")[0]);
                    this.getView().byId("idResYear_Month").setSelectedKey(data.Residuelservice.split(".")[1]);
                    this.getView().byId("idMaspYr").setValue(data.MinActivServic.split(".")[0]);
                    this.getView().byId("idMaspYr_Month").setSelectedKey(data.MinActivServic.split(".")[1]);
                    this.getView().byId("idSemiUrban").setValue(data.Semiurban.split(".")[0]);
                    this.getView().byId("idSemiUrban_Month").setSelectedKey(data.Semiurban.split(".")[1]);
                    this.getView().byId("idRural").setValue(data.Rural.split(".")[0]);
                    this.getView().byId("idRural_Month").setSelectedKey(data.Rural.split(".")[1]);


                    this.getView().byId("idChannel2").setValue(data.PromChannel);
                    this.getView().byId("idTest1").setValue(data.WrtExamReq);
                    this.getView().byId("idInter1").setValue(data.PiReq);
                    this.getView().byId("idGroupDis").setValue(data.GdReq);
                    this.getView().byId("idNoOfPost").setValue(data.Vacancy);

                    this.getView().byId("DRS4").setEnabled(false);
                    this.getView().byId("idOfficerCat").setEnabled(false);
                    this.getView().byId("idDatePick").setEnabled(false);
                    this.getView().byId("idAparMarks").setEnabled(false);
                    this.getView().byId("idMinAvg").setEnabled(false);
                    this.getView().byId("idMinAparMarks").setEnabled(false);

                    this.getView().byId("idResYear").setEnabled(false);
                    this.getView().byId("idResYear_Month").setEnabled(false);
                    this.getView().byId("idMaspYr").setEnabled(false);
                    this.getView().byId("idMaspYr_Month").setEnabled(false);
                    this.getView().byId("idSemiUrban").setEnabled(false);
                    this.getView().byId("idSemiUrban_Month").setEnabled(false);
                    this.getView().byId("idRural").setEnabled(false);
                    this.getView().byId("idRural_Month").setEnabled(false);

                    this.getView().byId("idChannel2").setEnabled(false);
                    this.getView().byId("idTest1").setEnabled(false);
                    this.getView().byId("idInter1").setEnabled(false);
                    this.getView().byId("idGroupDis").setEnabled(false);
                    this.getView().byId("idNoOfPost").setEnabled(false);
                    this.getView().byId("idOfficerToCat").setEnabled(false);

                }

            },

            _fGetExamCenterDataSuccess: function (oData) {


                that.getView().getModel("PromExamCenterModel").setData(oData);

            },

            _fnError: function (oData, response) {

                // alert("error - Application not updated");

                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = response.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },



            _fGetReqDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var LocalMDL = that.getView().getModel("PromotionReqLocalMDL");
                LocalMDL.setData(oData);

                that.data = oData;

                var RuralServiceTableMDL = new JSONModel(oData.RequestorToRural);
                that.getView().setModel(RuralServiceTableMDL, "RuralServiceTableMDL");

                that.getView().byId("idCheckBoxRuralDeclar").setText("I " + oData.RequestorToPersonal.EmployeeName + " hereby declare that I will abide by the GOI guidelines regarding promotion and shall not refuse Rural/Semi-urban posting under any circumstances as required by promotion guidelines.");
                that.getView().byId("idCheckBoxDeclar").setText("I " + oData.RequestorToPersonal.EmployeeName + " hereby declare that the above information submitted by me is true to my knowledge. If the above information is found incomplete/incorrect, I may be considered as disqualified for promotion.");

                if (oData.RequestorToDisability != null) {
                    if (oData.RequestorToDisability.newPhysicallyHandicap !== "") {
                        that.getView().byId("idCheckBoxPhyHand").setSelected(true);
                    }
                    if (oData.RequestorToDisability.ScribeReq !== "") {
                        that.getView().byId("idScribeReq").setSelectedIndex(0);
                    }
                    if (oData.RequestorToDisability.ExtraTimeReq !== "") {
                        that.getView().byId("idExtraTimeReq").setSelectedIndex(0);
                    }
                }

                //{PromotionCreateLocalMDL>/RequestorToDisability/ScribeReq}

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
            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {
                    sap.m.MessageToast.show("Promotion Process Created successfully.");
                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },

            onValidate: function (response) {
                var sAppliedUndrChannel = this.getView().byId("AppliedUndrChannelId").getSelectedKey(),
                    sDisclaimer1 = this.getView().byId("idCheckBoxRuralDeclar").getSelected(),
                    sDisclaimer2 = this.getView().byId("idCheckBoxDeclar").getSelected(),
                    swrittenExamId = this.getView().byId("writtenExamId").getSelectedKey(),
                    sexamcenterId = this.getView().byId("examcenterId").getSelectedKey(),

                    sidScribeReq = this.getView().byId("idScribeReq").getSelectedIndex(),
                    sidExtraTimeReq = this.getView().byId("idExtraTimeReq").getSelectedIndex();

                if (sAppliedUndrChannel == 0) {
                    sap.m.MessageBox.error("Please select Applied Under Channel.", {
                        title: "Error"
                    });
                    return;
                }
                if (sDisclaimer1 == false || sDisclaimer2 == false) {
                    sap.m.MessageBox.error("Please select all Declarations.", {
                        title: "Error"
                    });
                    return;
                }

                if (swrittenExamId == "") {
                    sap.m.MessageBox.error("Please select Written Exam Choice.", {
                        title: "Error"
                    });
                    return;
                }
                if (sexamcenterId == "") {
                    sap.m.MessageBox.error("Please select Examination Center.", {
                        title: "Error"
                    });
                    return;
                }



            },

            _onAdd: function () {
                var aKey = this.getView().byId("idPromotion").getSelectedKey();
                if (aKey == 'Sub Staff') {
                    this.getView().byId("DRS2").setValue("");
                    this.getView().byId("idDate1").setValue("");
                    this.getView().byId("idType").setValue("");
                    this.getView().byId("idEdu").setValue("");
                    // this.getView().byId("idMinActive").setValue("");
                    // this.getView().byId("idResService").setValue("");
                    this.getView().byId("idChannel").setValue("");
                    this.getView().byId("idTest").setValue("");
                    this.getView().byId("idInter").setValue("");
                    //  this.getView().byId("idExService").setValue("");
                    this.getView().byId("idNoPost").setValue("");

                    this.getView().byId("idMinActive").setValue("");
                    this.getView().byId("idMinActiveMonth").setSelectedKey('0');
                    this.getView().byId("idResService").setValue("");
                    this.getView().byId("idResServiceMonth").setSelectedKey('0');
                    this.getView().byId("idExService").setValue("");
                    this.getView().byId("idExServiceMonth").setSelectedKey('0');


                    this.getView().byId("DRS2").setEnabled(true);
                    this.getView().byId("idDate1").setEnabled(true);
                    this.getView().byId("idType").setEnabled(true);
                    this.getView().byId("idEdu").setEnabled(true);
                    // this.getView().byId("idMinActive").setEnabled(true);
                    //this.getView().byId("idResService").setEnabled(true);
                    this.getView().byId("idChannel").setEnabled(true);
                    this.getView().byId("idTest").setEnabled(true);
                    this.getView().byId("idInter").setEnabled(true);
                    //  this.getView().byId("idExService").setEnabled(true);
                    this.getView().byId("idNoPost").setEnabled(true);

                    this.getView().byId("idMinActive").setEnabled(true);
                    this.getView().byId("idMinActiveMonth").setEnabled(true);
                    this.getView().byId("idResService").setEnabled(true);
                    this.getView().byId("idResServiceMonth").setEnabled(true);
                    this.getView().byId("idExService").setEnabled(true);
                    this.getView().byId("idExServiceMonth").setEnabled(true);



                }

                if (aKey == 'Clerk') {
                    this.getView().byId("DRS5").setValue("");
                    this.getView().byId("idPick").setValue("");
                    this.getView().byId("idCh").setValue("");
                    this.getView().byId("idEdu2_1").setSelected(false);
                    this.getView().byId("idEdu2_2").setSelected(false);
                    this.getView().byId("idEdu2_3").setSelected(false);
                    this.getView().byId("idMaspYear1").setValue("");
                    this.getView().byId("idMaspYear1_Month").setSelectedKey('0');
                    this.getView().byId("idMaspYear2").setValue("");
                    this.getView().byId("idMaspYear2_Month").setSelectedKey('0');
                    this.getView().byId("idMaspYear3").setValue("");
                    this.getView().byId("idMaspYear3_Month").setSelectedKey('0');
                    this.getView().byId("idInpFactor").setValue("");
                    this.getView().byId("idInpFactor_Month").setSelectedKey('0');
                    this.getView().byId("idRes").setValue("");
                    this.getView().byId("idRes_Month").setSelectedKey('0');

                    this.getView().byId("idTest2").setValue("");
                    this.getView().byId("idInter2").setValue("");
                    this.getView().byId("idPost").setValue("");


                    this.getView().byId("DRS5").setEnabled(true);
                    this.getView().byId("idPick").setEnabled(true);
                    this.getView().byId("idCh").setEnabled(true);
                    this.getView().byId("idEdu2_1").setEnabled(true);
                    this.getView().byId("idEdu2_2").setEnabled(true);
                    this.getView().byId("idEdu2_3").setEnabled(true);
                    this.getView().byId("idMaspYear1").setEnabled(true);
                    this.getView().byId("idMaspYear1_Month").setEnabled(true);
                    this.getView().byId("idMaspYear2").setEnabled(true);
                    this.getView().byId("idMaspYear2_Month").setEnabled(true);
                    this.getView().byId("idMaspYear3").setEnabled(true);
                    this.getView().byId("idMaspYear3_Month").setEnabled(true);
                    this.getView().byId("idInpFactor").setEnabled(true);
                    this.getView().byId("idInpFactor_Month").setEnabled(true);
                    this.getView().byId("idRes").setEnabled(true);
                    this.getView().byId("idRes_Month").setEnabled(true);
                    this.getView().byId("idTest2").setEnabled(true);
                    this.getView().byId("idInter2").setEnabled(true);
                    this.getView().byId("idPost").setEnabled(true);
                }

                if (aKey == 'Officer') {
                    this.getView().byId("DRS4").setValue("");
                    this.getView().byId("idOfficerCat").setValue("");
                    this.getView().byId("idDatePick").setValue("");
                    this.getView().byId("idAparMarks").setValue("");
                    this.getView().byId("idMinAparMarks").setValue("");
                    this.getView().byId("idMinAvg").setValue("");
                    // this.getView().byId("idResYear").setValue("");
                    // this.getView().byId("idMaspYr").setValue("");
                    // this.getView().byId("idSemiUrban").setValue("");
                    // this.getView().byId("idRural").setValue("");
                    this.getView().byId("idResYear").setValue("");
                    this.getView().byId("idResYear_Month").setSelectedKey('0');
                    this.getView().byId("idMaspYr").setValue("");
                    this.getView().byId("idMaspYr_Month").setSelectedKey('0');
                    this.getView().byId("idSemiUrban").setValue("");
                    this.getView().byId("idSemiUrban_Month").setSelectedKey('0');
                    this.getView().byId("idRural").setValue("");
                    this.getView().byId("idRural_Month").setSelectedKey('0');

                    this.getView().byId("idChannel2").setValue("");
                    this.getView().byId("idTest1").setValue("");
                    this.getView().byId("idInter1").setValue("");
                    this.getView().byId("idGroupDis").setValue("");
                    this.getView().byId("idNoOfPost").setValue("");
                    this.getView().byId("idOfficerToCat").setValue("");

                    this.getView().byId("DRS4").setEnabled(true);
                    this.getView().byId("idOfficerCat").setEnabled(true);
                    this.getView().byId("idDatePick").setEnabled(true);
                    this.getView().byId("idAparMarks").setEnabled(true);
                    this.getView().byId("idMinAvg").setEnabled(true);

                    this.getView().byId("idResYear").setEnabled(true);
                    this.getView().byId("idResYear_Month").setEnabled(true);
                    this.getView().byId("idMaspYr").setEnabled(true);
                    this.getView().byId("idMaspYr_Month").setEnabled(true);
                    this.getView().byId("idSemiUrban").setEnabled(true);
                    this.getView().byId("idSemiUrban_Month").setEnabled(true);
                    this.getView().byId("idRural").setEnabled(true);
                    this.getView().byId("idRural_Month").setEnabled(true);

                    this.getView().byId("idChannel2").setEnabled(true);
                    this.getView().byId("idTest1").setEnabled(true);
                    this.getView().byId("idInter1").setEnabled(true);
                    this.getView().byId("idGroupDis").setEnabled(true);
                    this.getView().byId("idNoOfPost").setEnabled(true);
                    this.getView().byId("idMinAparMarks").setEnabled(true);
                    this.getView().byId("idOfficerToCat").setEnabled(true);

                }

            },

            _onGo: function () {

                var oModel = this.getView().getModel("PromExamCenterModel");
                oModel.setData("");
                oModel.refresh();
                var aSelected = this.getView().byId("idPromotion").getSelectedKey();
                if (aSelected == 'Sub Staff') {


                    this.getView().byId("subStaffForm").setVisible(true);
                    this.getView().byId("clerkForm").setVisible(false);
                    this.getView().byId("officerForm").setVisible(false);
                }

                if (aSelected == 'Clerk') {

                    this.getView().byId("subStaffForm").setVisible(false);
                    this.getView().byId("clerkForm").setVisible(true);
                    this.getView().byId("officerForm").setVisible(false);

                }
                if (aSelected == 'Officer') {
                    this.getView().byId("subStaffForm").setVisible(false);
                    this.getView().byId("clerkForm").setVisible(false);
                    this.getView().byId("officerForm").setVisible(true);

                }

            }


        });
    });