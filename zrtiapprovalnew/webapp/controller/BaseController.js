var that, oMainModel, AttachModel, AttachModel1, attData, Rtino, sRtino, attHrmSec, attPernr, oTimeModel, Appty, oHrmsec, oPernr, StatusCode;
sap.ui.define([

    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/UIComponent",
    "sap/ui/core/format/DateFormat",
    "sap/m/UploadCollectionParameter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
], function (Controller, JSONModel, UIComponent, DateFormat, UploadCollectionParameter, Filter, FilterOperator, MessageBox) {

    "use strict";

    return Controller.extend("zrtiapprovalnew.controller.BaseController", {

        // some basic functio8nalities

        // just this.getRouter() ...
        getRouter: function () {

            // ... instead of
            return UIComponent.getRouterFor(this);

        },
        // just this.getResoureBundle() ... 
        getResourceBundle: function () {

            // ... instead of
            return this.getOwnerComponent().getModel("i18n").getResourceBundle();

        },

        oDataFetch: function (sRtino, pAppty, pRtino) {
            that = this;
            Appty = pAppty;
            Rtino = pRtino;
            oHrmsec = "16";
            oPernr = "00000000";
            this.sRtino = sRtino;
            this.Appty = pAppty;
            sap.ui.core.BusyIndicator.show(0);
            that.getView().getModel().read("/ApplicationSet(Rtino='" + sRtino + "',Appty='" + Appty + "')", {
                urlParameters: {
                    "$expand": "SectionSet,AttachmentSet"

                },
                success: function (oData, response) {

                    oData.Comm = "";
                    StatusCode = oData.Reqst;
                    oMainModel = new sap.ui.model.json.JSONModel(oData);
                    oMainModel.setDefaultBindingMode("TwoWay");
                    that.getView().setModel(oMainModel, "oMainModel");

                    if (oData.Appty === "01"){
                        if (oData.Zmode === "01") {
                            that.getView().byId("idRegNum").setVisible(true);
                        }
                        else {
                            that.getView().byId("idRegNum").setVisible(false);
                        }
                    }   
                    else if (oData.Appty === "02") {
                        if (oData.Zmode === "01") {
                            that.getView().byId("idRegNum").setVisible(true);
                        }
                        else {
                            that.getView().byId("idRegNum").setVisible(false);
                        }
                        if (oData.Appe1Zmode === "01") {
                            that.getView().byId("idRegNum1").setVisible(true);
                        }
                        else {
                            that.getView().byId("idRegNum1").setVisible(false);
                        }
                    }
                    else if (oData.Appty === "03") {
                        if (oData.Zmode === "01") {
                            that.getView().byId("idRegNum").setVisible(true);
                        }
                        else {
                            that.getView().byId("idRegNum").setVisible(false);
                        }
                        if (oData.Appe1Zmode === "01") {
                            that.getView().byId("idRegNum1").setVisible(true);
                        }
                        else {
                            that.getView().byId("idRegNum1").setVisible(false);
                        }
                        if (oData.Appe2Zmode === "01") {
                            that.getView().byId("idRegNum2").setVisible(true);
                        }
                        else {
                            that.getView().byId("idRegNum2").setVisible(false);
                        }
                    }
                    else if (oData.Appty === "04") {
                        if (oData.Zmode === "01") {
                            that.getView().byId("idRegNum").setVisible(true);
                        }
                        else {
                            that.getView().byId("idRegNum").setVisible(false);
                        }
                        if (oData.Appe1Zmode === "01") {
                            that.getView().byId("idRegNum1").setVisible(true);
                        }
                        else {
                            that.getView().byId("idRegNum1").setVisible(false);
                        }
                        if (oData.Appe2Zmode === "01") {
                            that.getView().byId("idRegNum2").setVisible(true);
                        }
                        else {
                            that.getView().byId("idRegNum2").setVisible(false);
                        }
                        if (oData.Appe3Zmode === "01") {
                            that.getView().byId("idRegNum3").setVisible(true);
                        }
                        else {
                            that.getView().byId("idRegNum3").setVisible(false);
                        }
                    }

                    AttachModel1 = new sap.ui.model.json.JSONModel();
                    AttachModel1.setData([]);
                    that.getView().setModel(AttachModel1, "AttachModel1");

                    AttachModel = new sap.ui.model.json.JSONModel();
                    AttachModel.setData([]);
                    that.getView().setModel(AttachModel, "AttachModel");
                    that.getView().getModel("AttachModel").setData(oData.AttachmentSet.results);
                    AttachModel.refresh();
                    AttachModel.updateBindings();

                    var HRMtxt;

                    //====HRM text should come from Backend====

                    for (var i = 0; i < oData.AttachmentSet.results.length; i++) {
                        if (oData.AttachmentSet.results[i].Hrmsec === "00") {
                            HRMtxt = "HRM Legal Officer"
                        }
                        else if (oData.AttachmentSet.results[i].Hrmsec === "01") {
                            HRMtxt = "OAD"
                        }
                        else if (oData.AttachmentSet.results[i].Hrmsec === "02") {
                            HRMtxt = "OSR"
                        }
                        else if (oData.AttachmentSet.results[i].Hrmsec === "03") {
                            HRMtxt = "OBD"
                        }
                        else if (oData.AttachmentSet.results[i].Hrmsec === "04") {
                            HRMtxt = "SAL"
                        }
                        else if (oData.AttachmentSet.results[i].Hrmsec === "05") {
                            HRMtxt = "BPS"
                        }
                        else if (oData.AttachmentSet.results[i].Hrmsec === "06") {
                            HRMtxt = "NPS"
                        }
                        else if (oData.AttachmentSet.results[i].Hrmsec === "07") {
                            HRMtxt = "DMC"
                        }
                        else if (oData.AttachmentSet.results[i].Hrmsec === "08") {
                            HRMtxt = "PROMO"
                        }
                        else if (oData.AttachmentSet.results[i].Hrmsec === "09") {
                            HRMtxt = "TRANS"
                        }
                        else if (oData.AttachmentSet.results[i].Hrmsec === "10") {
                            HRMtxt = "PPG"
                        }
                        else if (oData.AttachmentSet.results[i].Hrmsec === "11") {
                            HRMtxt = "BOARD"
                        }
                        else if (oData.AttachmentSet.results[i].Hrmsec === "12") {
                            HRMtxt = "TRNG"
                        }
                        else if (oData.AttachmentSet.results[i].Hrmsec === "13") {
                            HRMtxt = "WELF"
                        }
                        else if (oData.AttachmentSet.results[i].Hrmsec === "14") {
                            HRMtxt = "LEGAL"
                        }
                        else if (oData.AttachmentSet.results[i].Hrmsec === "15") {
                            HRMtxt = "OTHERS"
                        }
                        else if (oData.AttachmentSet.results[i].Hrmsec === "16") {
                            HRMtxt = "APPROVER"
                        }

                        this.getView().byId("idAttTable").getItems()[i].getCells()[0].setText(HRMtxt);

                    }

                    // this.updateDelete();

                    sap.ui.core.BusyIndicator.hide();



                }.bind(this),
                error: function (oError, response) {

                    sap.ui.core.BusyIndicator.hide(0);
                    if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                    } else {
                        var sMsg = $(oError.responseText).find('message').first().text();
                    }
                    sap.m.MessageBox.error(sMsg);
                }.bind(this)
            });

        },

        //Function to set the visibility of delete button.
        updateDelete: function (oEvent) {
            
            oEvent.getSource().getItems().map(function (row) {
                if((row.getCells()[0].getProperty("text") == "APPROVER" && StatusCode == '02') || (row.getCells()[0].getProperty("text") == "APPROVER" && StatusCode == '08')) {
                    row.getDeleteControl().setVisible(true);
                } 
                else {
                    row.getDeleteControl().setVisible(false);
                }
            });
        },



        onAttachItemOpen: function (oEvent) {
            var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
            // window.open(obj.Uri);
            var Media = obj.__metadata.media_src;
            var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
            window.open(sMedia);
        },

        onBackPress: function () {
            this.getOwnerComponent().getRouter().navTo("View1");
        },

        onApprove: function (oEvent) {

            Appty = this.Appty;
            var SubModel = that.getView().getModel("oMainModel");
            var jModel = new sap.ui.model.json.JSONModel();
            var sData = SubModel.getJSON();
            jModel.setJSON(sData);

            // if (that.getView().byId("col5").getValue() !== "") {

            if (oEvent.getSource().mProperties.text === "Approve") {

                jModel.oData.Acton = "AP"
            }
            else {
                jModel.oData.Acton = "RJ"
            }

            for (var i = 0; i < jModel.oData.SectionSet.results.length; i++) {
                jModel.oData.SectionSet.results[i].Rtino = Rtino;
                jModel.oData.SectionSet.results[i].Appty = Appty;

                if (jModel.oData.SectionSet.results[i].Credt != "" && jModel.oData.SectionSet.results[i].Credt != null)
                    jModel.oData.SectionSet.results[i].Credt = that.dateForSap(jModel.oData.SectionSet.results[i].Credt);
                else
                    jModel.oData.SectionSet.results[i].Credt = null;

                if (jModel.oData.SectionSet.results[i].Recdt != "" && jModel.oData.SectionSet.results[i].Recdt != null)
                    jModel.oData.SectionSet.results[i].Recdt = that.dateForSap(jModel.oData.SectionSet.results[i].Recdt);
                else
                    jModel.oData.SectionSet.results[i].Recdt = null;

                if (jModel.oData.SectionSet.results[i].Chgdt != "" && jModel.oData.SectionSet.results[i].Chgdt != null)
                    jModel.oData.SectionSet.results[i].Chgdt = that.dateForSap(jModel.oData.SectionSet.results[i].Chgdt);
                else
                    jModel.oData.SectionSet.results[i].Chgdt = null;
            }


            for (var i = 0; i < jModel.oData.AttachmentSet.results.length; i++) {


                if (jModel.oData.AttachmentSet.results[i].CreateDate != "" && jModel.oData.AttachmentSet.results[i].CreateDate != null)
                    jModel.oData.AttachmentSet.results[i].CreateDate = that.dateForSap(jModel.oData.AttachmentSet.results[i].CreateDate);
                else
                    jModel.oData.AttachmentSet.results[i].CreateDate = null;

            }

            if (jModel.oData.Appdt != "" && jModel.oData.Appdt != null)
                jModel.oData.Appdt = that.dateForSap(jModel.oData.Appdt);
            else
                jModel.oData.Appdt = null;

            if (jModel.oData.Bnkdt != "" && jModel.oData.Bnkdt != null)
                jModel.oData.Bnkdt = that.dateForSap(jModel.oData.Bnkdt);
            else
                jModel.oData.Bnkdt = null;

            if (jModel.oData.Lstdt != "" && jModel.oData.Lstdt != null)
                jModel.oData.Lstdt = that.dateForSap(jModel.oData.Lstdt);
            else
                jModel.oData.Lstdt = null;

            if (jModel.oData.Hrmdt != "" && jModel.oData.Hrmdt != null)
                jModel.oData.Hrmdt = that.dateForSap(jModel.oData.Hrmdt);
            else
                jModel.oData.Hrmdt = null;

            if (jModel.oData.Credt != "" && jModel.oData.Credt != null)
                jModel.oData.Credt = that.dateForSap(jModel.oData.Credt);
            else
                jModel.oData.Credt = null;

            if (jModel.oData.Chgdt != "" && jModel.oData.Chgdt != null)
                jModel.oData.Chgdt = that.dateForSap(jModel.oData.Chgdt);
            else
                jModel.oData.Chgdt = null;

            if (jModel.oData.Actdt != "" && jModel.oData.Actdt != null)
                jModel.oData.Actdt = that.dateForSap(jModel.oData.Actdt);
            else
                jModel.oData.Actdt = null;

            if (jModel.oData.Appe1Dt != "" && jModel.oData.Appe1Dt != null)
                jModel.oData.Appe1Dt = that.dateForSap(jModel.oData.Appe1Dt);
            else
                jModel.oData.Appe1Dt = null;

            if (jModel.oData.Appe1BnkDt != "" && jModel.oData.Appe1BnkDt != null)
                jModel.oData.Appe1BnkDt = that.dateForSap(jModel.oData.Appe1BnkDt);
            else
                jModel.oData.Appe1BnkDt = null;

            if (jModel.oData.Appe1HrmDt != "" && jModel.oData.Appe1HrmDt != null)
                jModel.oData.Appe1HrmDt = that.dateForSap(jModel.oData.Appe1HrmDt);
            else
                jModel.oData.Appe1HrmDt = null;

            if (jModel.oData.Appe1LstDt != "" && jModel.oData.Appe1LstDt != null)
                jModel.oData.Appe1LstDt = that.dateForSap(jModel.oData.Appe1LstDt);
            else
                jModel.oData.Appe1LstDt = null;

            if (jModel.oData.Appe1ActDt != "" && jModel.oData.Appe1ActDt != null)
                jModel.oData.Appe1ActDt = that.dateForSap(jModel.oData.Appe1ActDt);
            else
                jModel.oData.Appe1ActDt = null;


            if (jModel.oData.Appe2Dt != "" && jModel.oData.Appe2Dt != null)
                jModel.oData.Appe2Dt = that.dateForSap(jModel.oData.Appe2Dt);
            else
                jModel.oData.Appe2Dt = null;

            if (jModel.oData.Appe2BnkDt != "" && jModel.oData.Appe2BnkDt != null)
                jModel.oData.Appe2BnkDt = that.dateForSap(jModel.oData.Appe2BnkDt);
            else
                jModel.oData.Appe2BnkDt = null;


            if (jModel.oData.Appe2HrmDt != "" && jModel.oData.Appe2HrmDt != null)
                jModel.oData.Appe2HrmDt = that.dateForSap(jModel.oData.Appe2HrmDt);
            else
                jModel.oData.Appe2HrmDt = null;

            if (jModel.oData.Appe2LstDt != "" && jModel.oData.Appe2LstDt != null)
                jModel.oData.Appe2LstDt = that.dateForSap(jModel.oData.Appe2LstDt);
            else
                jModel.oData.Appe2LstDt = null;

            if (jModel.oData.Appe2ActDt != "" && jModel.oData.Appe2ActDt != null)
                jModel.oData.Appe2ActDt = that.dateForSap(jModel.oData.Appe2ActDt);
            else
                jModel.oData.Appe2ActDt = null;


            if (jModel.oData.Appe3Dt != "" && jModel.oData.Appe3Dt != null)
                jModel.oData.Appe3Dt = that.dateForSap(jModel.oData.Appe3Dt);
            else
                jModel.oData.Appe3Dt = null;

            if (jModel.oData.Appe3BnkDt != "" && jModel.oData.Appe3BnkDt != null)
                jModel.oData.Appe3BnkDt = that.dateForSap(jModel.oData.Appe3BnkDt);
            else
                jModel.oData.Appe3BnkDt = null;

            if (jModel.oData.Appe3HrmDt != "" && jModel.oData.Appe3HrmDt != null)
                jModel.oData.Appe3HrmDt = that.dateForSap(jModel.oData.Appe3HrmDt);
            else
                jModel.oData.Appe3HrmDt = null;

            if (jModel.oData.Appe3LstDt != "" && jModel.oData.Appe3LstDt != null)
                jModel.oData.Appe3LstDt = that.dateForSap(jModel.oData.Appe3LstDt);
            else
                jModel.oData.Appe3LstDt = null;

            if (jModel.oData.Appe3ActDt != "" && jModel.oData.Appe3ActDt != null)
                jModel.oData.Appe3ActDt = that.dateForSap(jModel.oData.Appe3ActDt);
            else
                jModel.oData.Appe3ActDt = null;



            sap.ui.core.BusyIndicator.show();
            this.getView().getModel().create("/ApplicationSet", jModel.oData, {
                success: function (oData, response) {
                    sap.ui.core.BusyIndicator.hide(0);

                    if (oData.Acton === "AP") {
                        sap.m.MessageBox.success("Request Approved Successfully", {
                            actions: [MessageBox.Action.OK],
                            emphasizedAction: MessageBox.Action.OK,
                            onClose: function (sAction) {
                                that.getOwnerComponent().getRouter().navTo("View1");

                            }
                        });
                    }
                    if (oData.Acton === "RJ") {
                        sap.m.MessageBox.success("Request Rejected and sent back to HRM Legal Officer.", {
                            actions: [MessageBox.Action.OK],
                            emphasizedAction: MessageBox.Action.OK,
                            onClose: function (sAction) {
                                that.getOwnerComponent().getRouter().navTo("View1");

                            }
                        });
                    }


                }.bind(this),
                error: function (oError) {

                    sap.ui.core.BusyIndicator.hide(0);
                    if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                    } else {
                        var sMsg = $(oError.responseText).find('message').first().text();
                    }
                    sap.m.MessageBox.error(sMsg);
                }.bind(this)
            })

            // }
            // else {
            //     sap.m.MessageBox.error("Please Enter Comments");
            //     that.getView().byId("col5").setValueState("Error");
            // }
        },




        //comment History

        onShowDetialsAGM: function (oEvent) {
            // this.oindexShow = oEvent.getParameters().id.slice(-1);
            if (!this.idTimelineDiaAGDM) {
                this.idTimelineDiaAGDM = sap.ui.xmlfragment("timelineDtlsADGM",
                    "zrtiapprovalnew.Fragment.TimelineADGM", this);
                this.getView().addDependent(this.idTimelineDiaAGDM);
            }

            this.idTimelineDiaAGDM.open();

            var aFiltersRequ = [];
            aFiltersRequ.push(new sap.ui.model.Filter("Rtino", sap.ui.model.FilterOperator.EQ, Rtino));
            aFiltersRequ.push(new sap.ui.model.Filter("Appty", sap.ui.model.FilterOperator.EQ, this.Appty));


            sap.ui.core.BusyIndicator.show();
            that.getView().getModel().read("/ApplCommSet", {
                filters: aFiltersRequ,
                success: function (oData) {
                    sap.ui.core.BusyIndicator.hide();
                    that.getView().getModel("oTimeModel").setData(oData.results);
                },
                error: (that._fBackEndInvocationError)
            });


        },


        fnCancelADGM: function () {
            this.idTimelineDiaAGDM.destroy();
            this.idTimelineDiaAGDM = null;
        },

        dateForSap: function (inDate) {
            var tdDt = new Date(inDate);
            var h = tdDt.getUTCHours();
            var min = tdDt.getUTCMinutes() + 1;
            var sec = tdDt.getUTCSeconds() + 1;

            var uDtYyyy = '';
            var year = '';
            var mth = '';
            var day = '';
            var month = '';
            var fDay = '';
            year = tdDt.getFullYear();
            mth = tdDt.getMonth();
            day = tdDt.getDate();

            if (mth < 10) {
                month = (+(mth) + 1);
                if (month < 10) {
                    month = "0" + month;
                }
            } else
                month = "" + (+(mth) + 1);
            if (day < 10)
                fDay = '0' + day;
            else
                fDay = "" + day;
            uDtYyyy = year + "-" + month + "-" + fDay;

            var outDate = uDtYyyy + "T" + h + ":" + min + ":" + sec;
            return outDate;
        },




        _fBackEndInvocationError: function (oData, response) {

            var sMsg;
            if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
                sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;
            } else {
                sMsg = response.responseText;
            }
            sap.m.MessageBox.error(sMsg);
        },

        fnSetValueState: function (oEvent) {
            if ((oEvent.getSource().getValue) || (oEvent.getSource().getSelectedKey)) {
                oEvent.getSource().setValueState("None");
            }
        },


        //Attachments 


        onPressAttachments: function (oEvent) {

            // var Id = oEvent.getSource().getId().split("--")[2];
            // if (Id.includes("iCol5")) {

            //     attHrmSec = oEvent.getSource().getParent().getCells()[0].getSelectedKey();
            //     attPernr = oEvent.getSource().getParent().getCells()[1].getValue();
            //     if (attHrmSec === "") {
            //         sap.m.MessageBox.error("Please Select HRM Section");
            //         oEvent.getSource().getParent().getCells()[0].setValueState("Error");
            //         return;
            //     }
            //     if (attPernr === "" || attPernr === "00000000") {
            //         sap.m.MessageBox.error("Please Enter PF No.");
            //         oEvent.getSource().getParent().getCells()[1].setValueState("Error");
            //         return;
            //     }
            // }
            // else {
            //     attHrmSec = "00"
            //     attPernr = "00000000"
            // }


            that.getView().byId("dAtt").setContentWidth("50%");
            var tab = that.getView().byId("oFrmVersion");

            // this.getAttachments();

            that.getView().byId("dAtt").addContent(tab);
            that.getView().byId("dAtt").open();


        },


        fChangeUpload: function (oEvent) {
            

            Appty = this.Appty;

            attData = { results: [] };
            var Id = oEvent.getSource().getId().split("--")[2];
            var flnm = oEvent.getParameter("files")[0].name;
            var fTyp = oEvent.getParameter("files")[0].type;
            //files with same name - not allowed
            var UI_items = oEvent.getSource().getItems();
            for (var a = 0; a < UI_items.length; a++) {
                if (flnm == UI_items[a].getFileName()) {
                    var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                    sap.m.MessageBox.success(msg, {
                        title: "Information"
                    });

                    return;
                }
            }



            var oUploadCollection = oEvent.getSource();

            var oView = this.getView();
            var oModel = oView.getModel();
            var array = [];
            array.push(oEvent.getParameters().files[0]);
            oModel.refreshSecurityToken();
            // Header Token
            var oCustomerHeaderToken = new UploadCollectionParameter({
                name: "x-csrf-token",
                value: oModel.getSecurityToken()
            });
            oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

            array[0].Rtino = Rtino;
            array[0].Appty = this.Appty;
            array[0].Hrmsec = oHrmsec;
            array[0].Pernr = oPernr;
            array[0].FileName = array[0].name;
            array[0].Size = array[0].size;
            array[0].MimeType = array[0].type;

            attData.results.push(array[0]);

            //slug
            var slug = this.sRtino + "|" + Appty + "|" + oHrmsec + "|" + oPernr + "|" + flnm;


            this.uploadFile(slug);

        },

        uploadFile: function (slug) {
            

            sap.ui.core.BusyIndicator.show();
            var Uploaddata = this.getView().byId("idUploadCollection").getItems();
            var attacharry = [];
            var oServiceModel = this.getView().getModel();
            // /ApplicationSet(Rtino='" + sRtino + "',Appty='00')

            // ------------create entity set --------
            if (attData.results.length > 0) {
                if (attData.results[0].Uri === undefined) {

                    var obj = attData.results[0];
                    attacharry.push(obj);
                    var e = {
                        "x-csrf-token": oServiceModel.getSecurityToken(),
                        slug: slug
                    }
                    jQuery.ajax({
                        type: "POST",
                        url: oServiceModel.sServiceUrl + "/AttachmentSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: attacharry[0],
                        async: true,

                        success: function (oData, response) {

                            that.getAttachments();

                        },
                        error: function (error, response) {

                        }
                    })
                }
            }



        },

       

        getAttachments: function () {
            // Fetch Attachments
            

            if (this.Appty === undefined) {
                Appty = Appty;
            }
            else if (Appty === undefined) {
                Appty = this.Appty;
            }

            that.getView().byId("dAtt").destroy();
            
            that.oDataFetch(this.sRtino, Appty, Rtino);

        },

        fTypMissmatch: function () {
            
            var fileFin = "Allowed file type are JPEG, Word and PDF"
            sap.m.MessageBox.show(fileFin, {
                icon: sap.m.MessageBox.Icon.INFORMATION,
                title: "Information"
            });
            return 0;
        },

        fSizeExceed: function () {
            var fileFin = "Maximum file size is 1MB for upload"
            sap.m.MessageBox.show(fileFin, {
                icon: sap.m.MessageBox.Icon.INFORMATION,
                title: "Information"
            });
            return 0;

        },

        onCloseAttach: function (oEvent) {
            that.getView().byId("dAtt").close();
        },
        
        // //Delete table row
        onPressDelete: function (oEvent) {
            
            var oItem = oEvent.getParameter("listItem"),
            sPath = oItem.getBindingContext("AttachModel").getPath().split("/")[1];

            var AMdl = AttachModel.oData[sPath];

            var oFileName = AMdl.FileName;

            attData = { results: [] };
            Appty = this.Appty;

            attData.results.push(AttachModel.oData[sPath]);
            AttachModel.oData.splice(sPath, 1);

            // AMdl.splice(sPath, 1);
            
            AttachModel.refresh();
            AttachModel.updateBindings();
            debugger;
            //---Delete Entity Set
            that.getView().getModel().setUseBatch(false);
            that.getView().getModel().remove("/AttachmentSet(Rtino='" + this.sRtino + "',Appty='" + Appty + "',Hrmsec='" + oHrmsec + "',Pernr='" + oPernr + "',FileName='" + oFileName + "')", {

                method: "DELETE",

                success: function (oData) {


                },
                error: (that._fBackEndInvocationError)
            });

        },


    });

});